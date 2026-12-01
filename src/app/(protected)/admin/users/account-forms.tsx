"use client";

import { useActionState, useState } from "react";
import {
  BadgeCheck,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  createUserAction,
  deleteUserAction,
  resetUserPasswordAction,
  setUserStatusAction,
  type CreateUserState,
  type ManagedRole,
  type ResetPasswordState,
} from "@/app/actions/users";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";
import { cn } from "@/lib/utils";

const ROLES: { role: ManagedRole; label: string; hint: string }[] = [
  { role: "STUDENT", label: "Student", hint: "Joins a class" },
  { role: "PARENT", label: "Parent", hint: "Links a child" },
  { role: "TEACHER", label: "Teacher", hint: "Joins staff" },
  { role: "ADMIN", label: "Admin", hint: "Full access" },
];

export function CreateAccountForm({
  classes,
}: {
  classes: { id: string; name: string; section: string; year: string }[];
}) {
  const [state, formAction, pending] = useActionState<CreateUserState, FormData>(
    createUserAction,
    null
  );
  const [role, setRole] = useState<ManagedRole>("STUDENT");

  return (
    <form action={formAction} className="mt-4 space-y-3.5">
      <input type="hidden" name="role" value={role} />

      <div>
        <span className={labelCls}>Account type</span>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.role}
              type="button"
              onClick={() => setRole(r.role)}
              aria-pressed={role === r.role}
              className={cn(
                "rounded-xl border px-3 py-2 text-left transition",
                role === r.role
                  ? "border-brand-400 bg-brand-50 ring-4 ring-brand-500/10"
                  : "border-line bg-card hover:border-brand-200"
              )}
            >
              <span
                className={cn(
                  "block text-[12.5px] font-extrabold",
                  role === r.role ? "text-brand-700" : "text-ink-800"
                )}
              >
                {r.label}
              </span>
              <span className="block text-[10.5px] font-semibold text-ink-400">
                {r.hint}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="acc-create-name" className={labelCls}>
          Full name
        </label>
        <input
          id="acc-create-name"
          name="name"
          required
          minLength={2}
          maxLength={80}
          placeholder="Priya Sharma"
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="acc-create-email" className={labelCls}>
          Email
        </label>
        <input
          id="acc-create-email"
          name="email"
          type="email"
          required
          placeholder="priya@school.edu.in"
          className={inputCls}
        />
      </div>

      {role === "STUDENT" && (
        <div>
          <label htmlFor="acc-create-class" className={labelCls}>
            Class
          </label>
          <select
            id="acc-create-class"
            name="classId"
            required
            defaultValue=""
            className={inputCls}
          >
            <option value="" disabled>
              Select a class
            </option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.section} · {c.year}
              </option>
            ))}
          </select>
        </div>
      )}

      {role === "PARENT" && (
        <div>
          <label htmlFor="acc-create-adm" className={labelCls}>
            Child&apos;s admission number
          </label>
          <input
            id="acc-create-adm"
            name="admissionNo"
            required
            placeholder="ADM-2026-123456"
            className={inputCls}
          />
        </div>
      )}

      {state?.error && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 px-3.5 py-3 text-[12.5px] font-bold text-rose-600 ring-1 ring-rose-600/20"
        >
          {state.error}
        </p>
      )}

      {state?.created && (
        <div
          role="status"
          className="rounded-xl bg-mint-50 px-3.5 py-3 text-[12.5px] text-mint-700 ring-1 ring-mint-600/20"
        >
          <p className="flex items-center gap-1.5 font-extrabold text-mint-700">
            <BadgeCheck size={15} /> Account created — share these credentials
          </p>
          <p className="mt-1.5 font-mono text-[12px]">
            {state.created.email}
            <br />
            Password: <strong>{state.created.password}</strong>
          </p>
          <p className="mt-1.5 text-[11px] font-semibold text-mint-600/90">
            Shown only once. Ask them to change it in Account settings.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className={cn(btnPrimary, "w-full py-2.5")}
      >
        {pending ? (
          <>
            <Loader2 size={15} className="animate-spin" /> Creating…
          </>
        ) : (
          <>
            <UserPlus size={15} /> Create account
          </>
        )}
      </button>
    </form>
  );
}

const BTN =
  "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11.5px] font-bold transition";
const BTN_OK =
  "border-mint-200 bg-mint-50 text-mint-700 hover:bg-mint-100";
const BTN_WARN =
  "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100";
const BTN_DANGER =
  "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100";
const BTN_PLAIN =
  "border-line bg-card text-ink-600 hover:border-brand-200 hover:text-brand-700";

export function UserRowActions({
  user,
  isSelf,
}: {
  user: { id: string; email: string; role: string; status: string };
  isSelf: boolean;
}) {
  const [state, resetAction, resetting] = useActionState<
    ResetPasswordState,
    FormData
  >(resetUserPasswordAction, null);

  if (isSelf) {
    return (
      <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-400">
        <ShieldCheck size={13} /> This is you
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {user.status === "PENDING" && (
        <form action={setUserStatusAction}>
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="status" value="ACTIVE" />
          <button type="submit" className={cn(BTN, BTN_OK)}>
            <BadgeCheck size={13} /> Approve
          </button>
        </form>
      )}

      {user.status === "ACTIVE" && (
        <form action={setUserStatusAction}>
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="status" value="SUSPENDED" />
          <button type="submit" className={cn(BTN, BTN_WARN)}>
            Suspend
          </button>
        </form>
      )}

      {user.status === "SUSPENDED" && (
        <form action={setUserStatusAction}>
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="status" value="ACTIVE" />
          <button type="submit" className={cn(BTN, BTN_OK)}>
            Reactivate
          </button>
        </form>
      )}

      <form action={resetAction}>
        <input type="hidden" name="userId" value={user.id} />
        <button type="submit" disabled={resetting} className={cn(BTN, BTN_PLAIN)}>
          {resetting ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <KeyRound size={13} />
          )}
          Reset password
        </button>
      </form>

      <form
        action={deleteUserAction}
        onSubmit={(e) => {
          if (
            !window.confirm(
              `Delete ${user.email}? This permanently removes the account and its profile data.`
            )
          ) {
            e.preventDefault();
          }
        }}
      >
        <input type="hidden" name="userId" value={user.id} />
        <button type="submit" className={cn(BTN, BTN_DANGER)} aria-label="Delete account">
          <Trash2 size={13} /> Delete
        </button>
      </form>

      {state?.error && (
        <span className="w-full rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600">
          {state.error}
        </span>
      )}
      {state?.reset && (
        <span className="w-full rounded-lg bg-mint-50 px-2 py-1 text-[11px] font-semibold text-mint-700">
          New password for {state.reset.email}:{" "}
          <code className="font-mono font-bold">{state.reset.password}</code>
        </span>
      )}
    </div>
  );
}
