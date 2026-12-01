"use server";

import { compare } from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, homeFor } from "@/lib/auth";

export type LoginState = { error?: string } | null;

const attempts = new Map<string, { count: number; resetAt: number }>();

async function throttleKey(email: string) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local";
  return `${email}:${ip}`;
}

function throttled(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 12;
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  if (throttled(await throttleKey(email))) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  }

  let user;
  try {
    user = await db.user.findUnique({ where: { email } });
    if (!user || !(await compare(password, user.password))) {
      return { error: "Invalid email or password." };
    }
  } catch {
    return {
      error:
        "Could not reach the server — wait a few seconds (first load can be slow) and try again.",
    };
  }

  if (user.status === "PENDING") {
    return {
      error:
        "Your account is waiting for school admin approval. You can sign in once it is approved.",
    };
  }
  if (user.status !== "ACTIVE") {
    return {
      error:
        "This account is suspended. Contact the school admin to restore access.",
    };
  }

  try {
    await createSession(user);
  } catch {
    return { error: "Could not start your session — please try again." };
  }
  redirect(homeFor(user.role as never));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
