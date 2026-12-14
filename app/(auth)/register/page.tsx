/**
 * /register: Create account
 *
 * Who:  Public
 * Data:
 *   - Server action register() → POST {SPRING_API_URL}/api/auth/register
 * UI:
 *   - Account type toggle: Patient or Doctor (?as=doctor preselects Doctor).
 *   - Fields: full name, email, phone, password + confirm (8+ chars, a letter and a digit).
 *   - Doctor note: the profile must be completed and verified by an admin before it appears in search.
 *   - On success, logs in (cookies set) and redirects: patient → /patient, doctor → /doctor/profile.
 *   - 409 → "An account with this email already exists".
 */
import { Suspense } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RegisterForm } from "./register_form";

export const metadata = { title: "Create account" };

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const { as } = await searchParams;
  const defaultRole = as === "doctor" ? "DOCTOR" : "PATIENT";
  return <RegisterForm defaultRole={defaultRole} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-sky-50 via-white to-indigo-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-500/10" />

      <Card className="relative w-full max-w-md border-white/40 bg-background/70 shadow-2xl backdrop-blur-xl">
        <CardHeader className="items-center space-y-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-lg">
            <UserPlus className="size-6" />
          </span>
          <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
          <CardDescription>
            Choose your account type and fill in your details.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Suspense fallback={null}>
            <RegisterContent searchParams={searchParams} />
          </Suspense>
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          Already have an account?&nbsp;
          <Link
            href="/login"
            className="font-semibold text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
          >
            Log in
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}