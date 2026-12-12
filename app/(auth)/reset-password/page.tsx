import { Suspense } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata = { title: "Reset password" };

function InvalidLink() {
  return (
    <div className="space-y-4 text-center text-sm">
      <p className="text-destructive">This reset link is missing, invalid or has expired.</p>
      <Link
        href="/forgot-password"
        className="font-semibold text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
      >
        Request a new link
      </Link>
    </div>
  );
}

async function ResetContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!token) return <InvalidLink />;
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-sky-50 via-white to-indigo-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-500/10" />

      <Card className="relative w-full max-w-md border-white/40 bg-background/70 shadow-2xl backdrop-blur-xl">
        <CardHeader className="items-center space-y-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-lg">
            <KeyRound className="size-6" />
          </span>
          <CardTitle className="text-2xl font-bold">Set a new password</CardTitle>
          <CardDescription>
            Choose a strong password you haven&apos;t used before.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Suspense fallback={null}>
            <ResetContent searchParams={searchParams} />
          </Suspense>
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