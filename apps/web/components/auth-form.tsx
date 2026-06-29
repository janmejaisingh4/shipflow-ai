"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Github, Loader2 } from "lucide-react";
import { signIn, signUp } from "@repo/auth/client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    const result =
      mode === "signin"
        ? await signIn.email({ email, password })
        : await signUp.email({ email, password, name: String(data.get("name")) });
    setLoading(false);
    if (result.error) return setError(result.error.message ?? "Unable to continue");
    router.push("/dashboard");
    router.refresh();
  }
  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex items-center gap-2">
        <div className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
          S
        </div>
        <span className="text-lg font-semibold">ShipFlow AI</span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">
        {mode === "signin" ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {mode === "signin"
          ? "Sign in to continue to your workspace."
          : "Start turning product ideas into shipped work."}
      </p>
      <div className="mt-7 grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          onClick={() => signIn.social({ provider: "github", callbackURL: "/dashboard" })}
        >
          <Github /> GitHub
        </Button>
        <Button
          variant="outline"
          onClick={() => signIn.social({ provider: "google", callbackURL: "/dashboard" })}
        >
          <span className="font-bold">G</span> Google
        </Button>
      </div>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        OR
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && <Input name="name" placeholder="Full name" required minLength={2} />}
        <Input name="email" type="email" placeholder="you@company.com" required />
        <Input name="password" type="password" placeholder="Password" required minLength={8} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button className="w-full bg-indigo-600 hover:bg-indigo-500" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />}
          {mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {mode === "signin" ? "New to ShipFlow? " : "Already have an account? "}
        <Link
          className="font-medium text-foreground hover:underline"
          href={mode === "signin" ? "/auth/signup" : "/auth/signin"}
        >
          {mode === "signin" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}
