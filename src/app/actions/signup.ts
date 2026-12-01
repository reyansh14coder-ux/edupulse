"use server";

import { hash } from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, homeFor, type Role } from "@/lib/auth";

export type SignupState = { error?: string; message?: string } | null;

const SIGNUP_ROLES: Role[] = ["STUDENT", "PARENT", "TEACHER"];

const attempts = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

async function clientKey() {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local"
  );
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

export async function signupAction(
  _prev: SignupState,
  formData: FormData
): Promise<SignupState> {
  const ip = await clientKey();
  if (rateLimited(ip)) {
    return { error: "Too many attempts. Please try again in a while." };
  }

  const role = String(formData.get("role") ?? "").toUpperCase() as Role;
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const classId = String(formData.get("classId") ?? "").trim();
  const admissionNo = String(formData.get("admissionNo") ?? "")
    .trim()
    .toUpperCase();
  const code = String(formData.get("code") ?? "").trim();

  const requiredCode = process.env.SIGNUP_CODE?.trim();
  if (requiredCode && code !== requiredCode) {
    return { error: "Invalid school signup code." };
  }

  if (!SIGNUP_ROLES.includes(role)) {
    return { error: "Choose an account type to continue." };
  }
  if (name.length < 2 || name.length > 80) {
    return { error: "Enter your full name (2–80 characters)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (password.length > 72) {
    return { error: "Password must be 72 characters or fewer." };
  }
  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }

  const existing = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return { error: "An account with this email already exists. Sign in instead." };
  }

  const title =
    role === "STUDENT" ? "Student" : role === "PARENT" ? "Parent" : "Teacher";

  try {
    const hashed = await hash(password, 10);

    let user;
    if (role === "STUDENT") {
      const schoolClass = await db.schoolClass.findUnique({
        where: { id: classId },
        select: { id: true },
      });
      if (!schoolClass) {
        return { error: "Select your class to continue." };
      }
      const agg = await db.student.aggregate({
        where: { classId },
        _max: { rollNo: true },
      });
      const rollNo = (agg._max.rollNo ?? 0) + 1;
      const admission = await uniqueAdmissionNo();

      user = await db.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: { name, email, password: hashed, role, title, status: "ACTIVE" },
        });
        await tx.student.create({
          data: {
            userId: created.id,
            classId,
            rollNo,
            admissionNo: admission,
          },
        });
        return created;
      });
    } else if (role === "PARENT") {
      if (!admissionNo) {
        return {
          error: "Enter your child’s admission number to link their records.",
        };
      }
      const child = await db.student.findUnique({
        where: { admissionNo },
        select: { id: true },
      });
      if (!child) {
        return {
          error:
            "No student found with that admission number. Ask the school office for the exact number.",
        };
      }

      user = await db.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: { name, email, password: hashed, role, title, status: "ACTIVE" },
        });
        await tx.parentLink.create({
          data: { parentId: created.id, studentId: child.id },
        });
        return created;
      });
    } else {
      user = await db.user.create({
        data: { name, email, password: hashed, role, title, status: "PENDING" },
      });
    }

    if (role === "TEACHER") {
      return {
        message:
          "Account created. A school admin must approve teacher accounts before the first sign-in — ask your admin to approve you.",
      };
    }

    await createSession(user);
  } catch (e) {
    if (isUniqueError(e)) {
      return { error: "An account with this email already exists. Sign in instead." };
    }
    return {
      error: "Could not create your account right now. Please try again.",
    };
  }

  redirect(homeFor(role));
}
