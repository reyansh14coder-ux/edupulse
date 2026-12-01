"use server";

import { compare, hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, requireSession } from "@/lib/auth";

export type AccountState = { error?: string; success?: string } | null;

export async function updateProfileAction(
  _prev: AccountState,
  formData: FormData
): Promise<AccountState> {
  const session = await requireSession();

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (name.length < 2 || name.length > 80) {
    return { error: "Enter your full name (2–80 characters)." };
  }
  if (phone && !/^[+0-9][0-9 ()-]{5,19}$/.test(phone)) {
    return { error: "Enter a valid phone number." };
  }

  try {
    const user = await db.user.update({
      where: { id: session.sub },
      data: { name, phone: phone || null },
    });
    await createSession(user);
    revalidatePath("/account");
    return { success: "Profile updated." };
  } catch {
    return { error: "Could not update your profile. Please try again." };
  }
}

export async function changePasswordAction(
  _prev: AccountState,
  formData: FormData
): Promise<AccountState> {
  const session = await requireSession();

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!current) {
    return { error: "Enter your current password." };
  }
  if (next.length < 8) {
    return { error: "New password must be at least 8 characters." };
  }
  if (next.length > 72) {
    return { error: "New password must be 72 characters or fewer." };
  }
  if (next !== confirm) {
    return { error: "New passwords do not match." };
  }
  if (next === current) {
    return { error: "New password must be different from the current one." };
  }

  try {
    const user = await db.user.findUnique({
      where: { id: session.sub },
      select: { password: true },
    });
    if (!user || !(await compare(current, user.password))) {
      return { error: "Current password is incorrect." };
    }
    await db.user.update({
      where: { id: session.sub },
      data: { password: await hash(next, 10) },
    });
    return { success: "Password changed." };
  } catch {
    return { error: "Could not change your password. Please try again." };
  }
}
