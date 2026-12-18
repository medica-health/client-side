import { Suspense } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { VerifyEmailContent } from "./verify-email-content";

export const metadata = {
  title: "Verify email",
};

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10">
            <MailCheck className="size-6 text-primary" />
          </span>

          <CardTitle className="text-2xl">
            Verify your email
          </CardTitle>

          <CardDescription>
            We are checking your email verification link.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Suspense fallback={<p>Loading verification...</p>}>
            <VerifyEmailContent searchParams={searchParams} />
          </Suspense>
        </CardContent>

        <CardFooter className="justify-center">
          <Link href="/login" className="text-sm font-semibold underline">
            Back to login
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}