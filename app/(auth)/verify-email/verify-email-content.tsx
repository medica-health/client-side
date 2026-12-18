import Link from "next/link";

type Props = {
  searchParams: Promise<{ token?: string }>;
};

export async function VerifyEmailContent({ searchParams }: Props) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-destructive">
          Verification link is missing or invalid.
        </p>

        <Link href="/register" className="font-semibold underline">
          Create a new account
        </Link>
      </div>
    );
  }

  let status: "success" | "failure" | "unavailable" = "unavailable";
  let message = "Unable to connect to the verification service.";

  const apiUrl = process.env.API_URL;

  if (apiUrl) {
    try {
      const response = await fetch(
        `${apiUrl.replace(/\/$/, "")}/api/auth/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        status = "success";
        message = "Your email has been verified successfully!";
      } else {
        status = "failure";
        message = result.message || "Email verification failed. Your link may have expired.";
      }
    } catch {
      status = "unavailable";
      message = "Unable to connect to the verification service. Please try again later.";
    }
  }

  // Display the result outside try/catch
  return (
    <div className="space-y-3 text-center">
      <p
        role="status"
        className={
          status === "success"
            ? "font-semibold text-green-600"
            : "text-destructive"
        }
      >
        {message}
      </p>

      {status === "success" && (
        <Link href="/login" className="font-semibold underline">
          Continue to login
        </Link>
      )}

      {status === "failure" && (
        <Link href="/login" className="font-semibold underline">
          Go to login
        </Link>
      )}
    </div>
  );
}