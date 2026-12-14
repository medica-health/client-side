"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ROLE_HOME: Record<string, string> = {
  PATIENT: "/patient",
  DOCTOR: "/doctor",
  RECEPTION: "/reception",
  ADMIN: "/admin",
};

// Only allow paths on this site, to avoid open-redirect attacks.
function safeNext(next?: string) {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return null;
}

async function setAuthCookies(accessToken: string, refreshToken?: string) {
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  cookieStore.set("access_token", accessToken, { ...options, maxAge: 60 * 15 });
  if (refreshToken) {
    cookieStore.set("refresh_token", refreshToken, {
      ...options,
      maxAge: 60 * 60 * 24 * 7,
    });
  }
}

export async function login(input: {
  email: string;
  password: string;
  next?: string;
}): Promise<{ error: string } | void> {
  const baseUrl = process.env.SPRING_API_URL;
  if (!baseUrl) return { error: "Server is not configured. Check SPRING_API_URL." };

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: input.email, password: input.password }),
      cache: "no-store",
    });
  } catch {
    return { error: "Cannot reach the server. Is the Spring API running?" };
  }

  if (res.status === 429) {
    return { error: "Too many attempts. Please try again later." };
  }
  if (!res.ok) {
    return { error: "Invalid email or password" };
  }

  const body = await res.json();
  const data = body?.data;
  if (!data?.accessToken) {
    return { error: "Unexpected response from the server." };
  }

  await setAuthCookies(data.accessToken, data.refreshToken);

  const role = String(data.user?.role ?? data.role ?? "").toUpperCase();
  // redirect() must stay outside try/catch, because it works by throwing.
  redirect(safeNext(input.next) ?? ROLE_HOME[role] ?? "/");
}

export async function register(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: "PATIENT" | "DOCTOR";
}): Promise<{ error: string } | void> {
  const baseUrl = process.env.SPRING_API_URL;
  if (!baseUrl) return { error: "Server is not configured. Check SPRING_API_URL." };

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { error: "Cannot reach the server. Is the Spring API running?" };
  }

  if (res.status === 409) {
    return { error: "An account with this email already exists" };
  }
  if (res.status === 429) {
    return { error: "Too many attempts. Please try again later." };
  }
  if (!res.ok) {
    return { error: "Could not create your account. Please check your details." };
  }

  const body = await res.json();
  const data = body?.data;
  const home = input.role === "DOCTOR" ? "/doctor/profile" : "/patient";

  // If the API returns tokens, log the user in with cookies.
  if (data?.accessToken) {
    await setAuthCookies(data.accessToken, data.refreshToken);
    redirect(home);
  }

  // No tokens in the reply: send them to log in instead.
  redirect("/login");
}

export async function forgotPassword(input: {
  email: string;
}): Promise<{ error?: string }> {
  const baseUrl = process.env.SPRING_API_URL;
  if (!baseUrl) return { error: "Server is not configured. Check SPRING_API_URL." };

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: input.email }),
      cache: "no-store",
    });
  } catch {
    return { error: "Cannot reach the server. Is the Spring API running?" };
  }

  if (res.status === 429) {
    return { error: "Too many attempts. Please try again later." };
  }
  if (res.status >= 500) {
    return { error: "Something went wrong. Please try again." };
  }

  // Any other reply counts as success, so the page never reveals
  // whether the email belongs to an account.
  return {};
}

export async function resetPassword(input: {
  token: string;
  newPassword: string;
}): Promise<{ error?: string; tokenInvalid?: boolean } | void> {
  const baseUrl = process.env.SPRING_API_URL;
  if (!baseUrl) return { error: "Server is not configured. Check SPRING_API_URL." };

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: input.token, newPassword: input.newPassword }),
      cache: "no-store",
    });
  } catch {
    return { error: "Cannot reach the server. Is the Spring API running?" };
  }

  if (res.status === 429) {
    return { error: "Too many attempts. Please try again later." };
  }
  if (!res.ok) {
    return { error: "This reset link is invalid or has expired.", tokenInvalid: true };
  }

  // redirect() works by throwing, so keep it outside try/catch.
  redirect("/login?reset=success");
}

