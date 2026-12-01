"use server";

import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const USER_ROLES = ["ADMIN", "TEACHER", "PARENT", "STUDENT"] as const;
export type ManagedRole = (typeof USER_ROLES)[number];

const STATUSES = ["ACTIVE", "PENDING", "SUSPENDED"] as const;

const TITLE: Record<ManagedRole, string> = {
  ADMIN: "School admin",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

export type CreateUserState =
  | {
      error?: string;
      created?: { name: string; email: string; password: string; role: ManagedRole };
    }
  | null;

export type ResetPasswordState =
  | { error?: string; reset?: { email: string; password: string } }
  | null;

function tempPassword() {
  return `Vidy-${randomBytes(4).toString("hex")}`;
}

function isUniqueError(e: unknown) {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    (e as { code?: string }).code === "P2002"
  );
}

async function uniqueAdmissionNo() {
  const year = new Date().getFullYear();
  for (let i = 0; i < 5; i++) {
    const candidate = `ADM-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = await db.student.findUnique({
      where: { admissionNo: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
  }
  return `ADM-${year}-${Date.now()}`;
}

async function activeAdminsLeft(excludeId: string) {
  return db.user.count({
    where: { role: "ADMIN", status: "ACTIVE", id: { not: excludeId } },
  });
}

export async function createUserAction(
  _prev: CreateUserState,
  formData: FormData
): Promise<CreateUserState> {
  const session = await requireSession(["ADMIN"]);

  const role = String(formData.get("role") ?? "").toUpperCase() as ManagedRole;
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const classId = String(formData.get("classId") ?? "").trim();
  const admissionNo = String(formData.get("admissionNo") ?? "")
    .trim()
    .toUpperCase();

  if (!USER_ROLES.includes(role)) {
    return { error: "Choose an account type." };
  }
  if (name.length < 2 || name.length > 80) {
    return { error: "Enter a full name (2–80 characters)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }

  const existing = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const password = tempPassword();
  const hashed = await hash(password, 10);

  try {
    if (role === "STUDENT") {
      const schoolClass = await db.schoolClass.findUnique({
        where: { id: classId },
        select: { id: true },
      });
      if (!schoolClass) {
        return { error: "Select the student's class." };
      }
      const agg = await db.student.aggregate({
        where: { classId },
        _max: { rollNo: true },
      });
      const admission = await uniqueAdmissionNo();

      await db.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: { name, email, password: hashed, role, title: TITLE[role] },
        });
        await tx.student.create({
          data: {
            userId: created.id,
            classId,
            rollNo: (agg._max.rollNo ?? 0) + 1,
            admissionNo: admission,
          },
        });
      });
    } else if (role === "PARENT") {
      if (!admissionNo) {
        return { error: "Enter the child's admission number to link the parent." };
      }
      const child = await db.student.findUnique({
        where: { admissionNo },
        select: { id: true },
      });
      if (!child) {
        return { error: "No student found with that admission number." };
      }

      await db.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: { name, email, password: hashed, role, title: TITLE[role] },
        });
        await tx.parentLink.create({
          data: { parentId: created.id, studentId: child.id },
        });
      });
    } else {
      await db.user.create({
        data: { name, email, password: hashed, role, title: TITLE[role] },
      });
    }
  } catch (e) {
    if (isUniqueError(e)) {
      return { error: "An account with this email or admission number already exists." };
    }
    return { error: "Could not create the account. Please try again." };
  }

  await logAudit("ACCOUNT_CREATED", {
    detail: `${role} ${email} created by ${session.email}`,
  });
  revalidatePath("/admin/users");

  return { created: { name, email, password, role } };
}

export async function setUserStatusAction(formData: FormData) {
  const session = await requireSession(["ADMIN"]);
  const userId = String(formData.get("userId") ?? "");
  const status = String(formData.get("status") ?? "").toUpperCase();

  if (!STATUSES.includes(status as (typeof STATUSES)[number])) {
    redirect("/admin/users?msg=Invalid+status+change");
  }
  if (userId === session.sub) {
    redirect("/admin/users?msg=You+cannot+change+your+own+account+status");
  }

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true },
  });
  if (!target) {
    redirect("/admin/users?msg=Account+not+found");
  }

  if (target.role === "ADMIN" && status !== "ACTIVE") {
    if ((await activeAdminsLeft(target.id)) === 0) {
      redirect("/admin/users?msg=At+least+one+active+admin+is+required");
    }
  }

  await db.user.update({ where: { id: target.id }, data: { status } });
  await logAudit("ACCOUNT_STATUS", {
    detail: `${target.email} set to ${status} by ${session.email}`,
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?msg=Account+updated");
}

export async function resetUserPasswordAction(
  _prev: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const session = await requireSession(["ADMIN"]);
  const userId = String(formData.get("userId") ?? "");

  if (userId === session.sub) {
    return { error: "Use Account settings to change your own password." };
  }

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true },
  });
  if (!target) {
    return { error: "Account not found." };
  }

  const password = tempPassword();
  try {
    await db.user.update({
      where: { id: target.id },
      data: { password: await hash(password, 10) },
    });
  } catch {
    return { error: "Could not reset the password. Please try again." };
  }

  await logAudit("PASSWORD_RESET", {
    detail: `Password reset for ${target.email} by ${session.email}`,
  });
  revalidatePath("/admin/users");

  return { reset: { email: target.email, password } };
}

export async function deleteUserAction(formData: FormData) {
  const session = await requireSession(["ADMIN"]);
  const userId = String(formData.get("userId") ?? "");

  if (userId === session.sub) {
    redirect("/admin/users?msg=You+cannot+delete+your+own+account");
  }

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true },
  });
  if (!target) {
    redirect("/admin/users?msg=Account+not+found");
  }

  if (target.role === "ADMIN") {
    if ((await activeAdminsLeft(target.id)) === 0) {
      redirect("/admin/users?msg=At+least+one+active+admin+is+required");
    }
  }

  await db.user.delete({ where: { id: target.id } });
  await logAudit("ACCOUNT_DELETED", {
    detail: `${target.email} deleted by ${session.email}`,
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?msg=Account+deleted");
}
