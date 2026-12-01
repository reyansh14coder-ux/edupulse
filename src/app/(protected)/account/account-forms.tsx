"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import {
  changePasswordAction,
  updateProfileAction,
  type AccountState,
} from "@/app/actions/account";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";
import { cn } from "@/lib/utils";

function Alert({ state }: { state: AccountState }) {
  if (!state) return null;
  if (state.error) {
    return (
      <p
        role="alert"
        className="rounded-xl bg-rose-50 px-3.5 py-3 text-[13px] font-bold text-rose-600 ring-1 ring-rose-600/20"
      >
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p
        role="status"
        className="rounded-xl bg-mint-50 px-3.5 py-3 text-[13px] font-bold text-mint-600 ring-1 ring-mint-600/20"
      >
        {state.success}
      </p>
    );
  }
  return null;
}

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, formAction, pending] = useActionState<AccountState, FormData>(
    updateProfileAction,
    null
  );

  return (
    <form action={formAction} className="mt-4 space-y-4">
      <div>
        <label htmlFor="acc-name" className={labelCls}>
          Full name
        </label>
        <input
          id="acc-name"
          name="name"
          type="text"
          defaultValue={name}
          required
          minLength={2}
          maxLength={80}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="acc-phone" className={labelCls}>
          Phone (optional)
        </label>
        <input
          id="acc-phone"
          name="phone"
          type="tel"
          defaultValue={phone}
          placeholder="+91 98765 43210"
          className={inputCls}
        />
      </div>
      <Alert state={state} />
      <button type="submit" disabled={pending} className={cn(btnPrimary, "w-full py-2.5")}>
        {pending ? (
          <>
            <Loader2 size={15} className="animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Save size={15} /> Save profile
          </>
        )}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<AccountState, FormData>(
    changePasswordAction,
    null
  );

  return (
    <form action={formAction} className="mt-4 space-y-4">
      <div>
        <label htmlFor="pw-current" className={labelCls}>
          Current password
        </label>
        <input
          id="pw-current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="pw-next" className={labelCls}>
          New password
        </label>
        <input
          id="pw-next"
          name="next"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="pw-confirm" className={labelCls}>
          Confirm new password
        </label>
        <input
          id="pw-confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className={inputCls}
        />
      </div>
      <Alert state={state} />
      <button type="submit" disabled={pending} className={cn(btnPrimary, "w-full py-2.5")}>
        {pending ? (
          <>
            <Loader2 size={15} className="animate-spin" /> Updating…
          </>
        ) : (
          <>
            <Save size={15} /> Update password
          </>
        )}
      </button>
    </form>
  );
}
