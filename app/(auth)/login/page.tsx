/**
 * /login: Log in
 *
 * Who:  Public (signed-in users are redirected to their dashboard by proxy.ts)
 * Data:
 *   - Server action login() in lib/auth-actions.ts → POST {SPRING_API_URL}/api/auth/login
 * UI:
 *   - Email and password form (react-hook-form + zod), with a show-password toggle.
 *   - On success the action stores the access and refresh tokens in httpOnly cookies, then redirects to ?next= or the role's home (/patient, /doctor, /reception, /admin).
 *   - Shows a generic "Invalid email or password" error and handles 429 (too many attempts).
 *   - Links: Forgot password, Create account.
 */
import { Suspense } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata = { title: "Log in" };

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string }>;
}) {
  const { next, reset } = await searchParams;
  return (
    <>
      {reset === "success" && (
        <p
          role="status"
          className="mb-4 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
        >
          Your password has been changed. Please log in.
        </p>
      )}
      <LoginForm next={next} />
    </>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string }>;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-sky-50 via-white to-indigo-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-500/10" />

      <Card className="relative w-full max-w-md border-white/40 bg-background/70 shadow-2xl backdrop-blur-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>
            Enter your email and password to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={null}>
            <LoginContent searchParams={searchParams} />
          </Suspense>
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          Don&apos;t have an account?&nbsp;
          <Link
            href="/register"
            className="font-semibold text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
          >
            Create account
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}