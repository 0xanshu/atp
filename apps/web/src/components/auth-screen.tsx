"use client";

import { IconBrandGithub } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Separator } from "~/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { authClient } from "~/server/better-auth/client";

type AuthMode = "sign-in" | "sign-up";

function getAuthErrorMessage(errorCode?: string) {
  if (!errorCode) return null;

  const messages: Record<string, string> = {
    access_denied: "GitHub sign-in was cancelled.",
    email_not_found:
      "GitHub did not provide an email. You can try again or use email sign-up.",
    state_invalid: "The sign-in request expired. Please try again.",
  };

  return `${messages[errorCode] ?? "GitHub sign-in failed."} (${errorCode})`;
}

export function AuthScreen({ authError }: { authError?: string }) {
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

  function changeMode(value: string | null) {
    if (value !== "sign-in" && value !== "sign-up") return;
    setMode(value);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result =
        mode === "sign-up"
          ? await authClient.signUp.email({
              name,
              email,
              password,
              callbackURL: "/",
            })
          : await authClient.signIn.email({
              email,
              password,
              callbackURL: "/",
            });

      if (result.error) {
        setErrorMessage(result.error.message ?? "Authentication failed.");
        return;
      }

      setSuccessMessage(mode === "sign-up" ? "Account created." : "Signed in.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Authentication failed.",
      );
    } finally {
      setPending(false);
    }
  }

  async function signInWithGitHub() {
    setPending(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
      });

      if (result.error) {
        setErrorMessage(result.error.message ?? "GitHub sign-in failed.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "GitHub sign-in failed.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="bg-background text-foreground flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>ATP account</CardTitle>
          <CardDescription>
            Sign in or create an account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={mode} onValueChange={changeMode}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sign-in">Sign in</TabsTrigger>
              <TabsTrigger value="sign-up">Sign up</TabsTrigger>
            </TabsList>
            <TabsContent value={mode} className="pt-4">
              <form className="space-y-4" onSubmit={submitEmail}>
                {mode === "sign-up" && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      disabled={pending}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    disabled={pending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={
                      mode === "sign-up" ? "new-password" : "current-password"
                    }
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    disabled={pending}
                  />
                </div>
                <Button className="w-full" type="submit" disabled={pending}>
                  {pending
                    ? "Please wait..."
                    : mode === "sign-up"
                      ? "Create account"
                      : "Sign in"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {errorMessage && (
            <p className="text-destructive text-sm" role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="text-muted-foreground text-sm" role="status">
              {successMessage}
            </p>
          )}

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-muted-foreground text-xs">or</span>
            <Separator className="flex-1" />
          </div>

          <Button
            className="w-full"
            type="button"
            variant="outline"
            disabled={pending}
            onClick={signInWithGitHub}
          >
            <IconBrandGithub aria-hidden="true" />
            Continue with GitHub
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
