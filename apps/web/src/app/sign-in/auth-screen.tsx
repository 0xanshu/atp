"use client";

import { IconBrandGithub } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useId, useState, type CSSProperties, type FormEvent } from "react";

import { ACCENTS } from "~/components/dashboard/context";
import { CheckIcon } from "~/components/dashboard/icons";
import {
  BrandMark,
  ENTER_CLS,
  Segmented,
  ThemeToggleButton,
} from "~/components/dashboard/ui";
import { cn } from "~/lib/utils";
import { authClient } from "~/server/better-auth/client";

type AuthMode = "sign-in" | "sign-up";

const INPUT_CLS =
  "h-[38px] w-full rounded-[10px] border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3 text-[13px] text-[var(--ad-text)] outline-none placeholder:text-[var(--ad-text-3)] focus-visible:ring-2 focus-visible:ring-[var(--ad-accent)] disabled:cursor-not-allowed disabled:opacity-50";

const AUTH_COPY: Record<
  AuthMode,
  {
    title: string;
    subtitle: string;
    submitLabel: string;
    pendingLabel: string;
    successMessage: string;
    passwordAutoComplete: string;
  }
> = {
  "sign-in": {
    title: "Sign in to ATP",
    subtitle: "Sign in to access open games and market pools.",
    submitLabel: "Sign in",
    pendingLabel: "Signing in…",
    successMessage: "Signed in.",
    passwordAutoComplete: "current-password",
  },
  "sign-up": {
    title: "Create your account",
    subtitle: "Create an account to access open games and market pools.",
    submitLabel: "Create account",
    pendingLabel: "Creating account…",
    successMessage: "Account created.",
    passwordAutoComplete: "new-password",
  },
};

function getAuthErrorMessage(errorCode?: string) {
  if (!errorCode) return null;

  const messages: Record<string, string> = {
    access_denied: "GitHub sign-in was cancelled.",
    email_not_found:
      "GitHub did not provide an email. You can try again or use email sign-up.",
    state_invalid: "The sign-in request expired. Please try again.",
  };

  return messages[errorCode] ?? `GitHub sign-in failed. (${errorCode})`;
}

function AuthField({
  id,
  label,
  type = "text",
  autoComplete,
  placeholder,
  minLength,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  type?: string;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
  value: string;
  disabled: boolean;
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="block text-[12.5px] font-medium text-[var(--ad-text-2)]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        className={INPUT_CLS}
        autoComplete={autoComplete}
        placeholder={placeholder}
        minLength={minLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
      />
    </div>
  );
}

export function AuthScreen({ authError }: { authError?: string }) {
  const headingId = useId();
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    getAuthErrorMessage(authError),
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const copy = AUTH_COPY[mode];

  function changeMode(next: AuthMode) {
    setMode(next);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function runAuth(
    fallbackMessage: string,
    request: () => Promise<{ error?: { message?: string | null } | null }>,
    onSuccess?: () => void,
  ) {
    setPending(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await request();
      if (result.error) {
        setErrorMessage(result.error.message ?? fallbackMessage);
        return;
      }
      onSuccess?.();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : fallbackMessage,
      );
    } finally {
      setPending(false);
    }
  }

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runAuth(
      "Authentication failed.",
      () =>
        mode === "sign-up"
          ? authClient.signUp.email({
              name,
              email,
              password,
              callbackURL: "/dashboard",
            })
          : authClient.signIn.email({
              email,
              password,
              callbackURL: "/dashboard",
            }),
      () => {
        setSuccessMessage(copy.successMessage);
        router.push("/dashboard");
        router.refresh();
      },
    );
  }

  function signInWithGitHub() {
    void runAuth("GitHub sign-in failed.", () =>
      authClient.signIn.social({
        provider: "github",
        callbackURL: "/dashboard",
      }),
    );
  }

  return (
    <main
      className="relative flex min-h-svh items-center justify-center bg-[var(--ad-bg)] px-4 py-8 font-sans text-[var(--ad-text)] antialiased"
      style={
        {
          "--accent": ACCENTS.amber.ui,
          "--ad-accent": ACCENTS.amber.ui,
          "--ad-stagger": "55ms",
          "--radius": "0.625rem",
        } as CSSProperties
      }
    >
      <div className="absolute top-4 right-4">
        <ThemeToggleButton />
      </div>

      <section
        aria-labelledby={headingId}
        className={cn(
          "flex w-full max-w-[400px] flex-col gap-5 rounded-xl border border-[var(--ad-border)] bg-[var(--ad-surface-2)] p-6",
          ENTER_CLS,
        )}
        style={{ "--i": 1 } as CSSProperties}
      >
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="text-[13px] font-semibold text-[var(--ad-text)]">
              ATP
            </span>
          </div>
          <h1 id={headingId} className="m-0 text-[22px] font-semibold tracking-[-0.02em]">
            {copy.title}
          </h1>
          <p className="m-0 text-[13px] text-[var(--ad-text-2)]">
            {copy.subtitle}
          </p>
        </header>

        <Segmented
          label="Authentication mode"
          options={[
            { id: "sign-in", label: "Sign in" },
            { id: "sign-up", label: "Sign up" },
          ]}
          value={mode}
          onChange={changeMode}
        />

        <form className="flex flex-col gap-3.5" onSubmit={submitEmail}>
          {mode === "sign-up" && (
            <AuthField
              id="name"
              label="Name"
              autoComplete="name"
              placeholder="Ada Lovelace"
              value={name}
              disabled={pending}
              onChange={setName}
            />
          )}

          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            disabled={pending}
            onChange={setEmail}
          />

          <AuthField
            id="password"
            label="Password"
            type="password"
            autoComplete={copy.passwordAutoComplete}
            placeholder="At least 8 characters"
            minLength={8}
            value={password}
            disabled={pending}
            onChange={setPassword}
          />

          <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className="mt-1 inline-flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg bg-[var(--ad-accent)] px-3.5 text-[13px] font-medium text-white transition-[transform,opacity] duration-150 ease-[var(--ad-ease-out)] hover:opacity-90 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? copy.pendingLabel : copy.submitLabel}
          </button>
        </form>

        {errorMessage && (
          <p
            className="m-0 rounded-[10px] border border-[color-mix(in_srgb,var(--ad-bad)_25%,transparent)] bg-[color-mix(in_srgb,var(--ad-bad)_10%,var(--ad-surface))] px-3 py-2.5 text-[12.5px] leading-[1.45] text-[var(--ad-bad)]"
            role="alert"
          >
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p
            className="m-0 flex items-center gap-2 rounded-[10px] border border-[color-mix(in_srgb,var(--ad-good)_25%,transparent)] bg-[color-mix(in_srgb,var(--ad-good)_10%,var(--ad-surface))] px-3 py-2.5 text-[12.5px] leading-[1.45] text-[var(--ad-good)]"
            role="status"
          >
            <CheckIcon size={14} strokeWidth={2} aria-hidden="true" />
            {successMessage}
          </p>
        )}

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-[var(--ad-border)]" aria-hidden="true" />
          <span className="text-[11.5px] text-[var(--ad-text-3)]">or</span>
          <span className="h-px flex-1 bg-[var(--ad-border)]" aria-hidden="true" />
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={signInWithGitHub}
          className="inline-flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3.5 text-[13px] font-medium text-[var(--ad-text)] transition-[transform,border-color,color] duration-150 ease-[var(--ad-ease-out)] hover:border-[var(--ad-accent)] hover:text-[var(--ad-accent)] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconBrandGithub size={16} aria-hidden="true" />
          Continue with GitHub
        </button>
      </section>
    </main>
  );
}
