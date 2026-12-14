/**
 * /forgot-password: Forgot password
 *
 * Who:  Public
 * Data:
 *   - Server action → POST {SPRING_API_URL}/api/auth/forgot-password
 * UI:
 *   - Email field. Always shows "If the account exists, a reset link has been sent" (no account enumeration).
 */
import Link from "next/link";
import { MailQuestion } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-sky-50 via-white to-indigo-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-500/10" />

      <Card className="relative w-full max-w-md border-white/40 bg-background/70 shadow-2xl backdrop-blur-xl">
        <CardHeader className="items-center space-y-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-lg">
            <MailQuestion className="size-6" />
          </span>
          <CardTitle className="text-2xl font-bold">Forgot your password?</CardTitle>
          <CardDescription>
            Enter your email and we&apos;ll send you a link to reset it.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ForgotPasswordForm />
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="font-semibold text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
          >
            Back to log in
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}