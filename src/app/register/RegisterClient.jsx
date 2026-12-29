"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import AuthLayout from "@/components/AuthLayout";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "h-12 w-full rounded-[0.6rem] border border-edge bg-field px-3 text-sm text-ink placeholder:text-faint outline-none transition focus:border-sign focus:ring-2 focus:ring-sign/25";

export default function RegisterPage() {
  const router = useRouter();
  const passwordRef = useRef(null);

  // Show / hide password
  function togglePassword() {
    const input = passwordRef.current;
    input.type = input.type === "password" ? "text" : "password";
  }

  // Register with email + password
  async function handleRegister(e) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const user = Object.fromEntries(formData.entries());

    // TODO: register logic here

    const { error } = await authClient.signUp.email({
      email: user.email,
      password: user.password,
      name: user.name,
      image: user.photoURL,
    });

    if (error) {
      const exists =
        error.code?.includes("USER_ALREADY_EXISTS") ||
        error.message?.toLowerCase().includes("already exist");

      if (exists) {
        toast.error(
          "An account with this email already exists. Please log in.",
        );
        setTimeout(() => {
          window.location.replace("/login");
        }, 1500);
      } else {
        toast.error(error.message || "Something went wrong. Please try again.");
      }
      return;
    }

    toast.success("Account created successfully!");
    setTimeout(() => {
      window.location.replace("/");
    }, 1000);
  }

  // Continue with Google
  async function handleGoogle() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
      newUserCallbackURL: "/",
    });

    if (error) {
      toast.error(error.message || "Google login failed.");
    }
  }

  return (
    <>
      {/* Outside <main> so the navbar can't cover it. Centered pop-up. */}
      <Toaster
        position="top-center"
        containerStyle={{ top: "42%" }}
        toastOptions={{ className: "rn-toast" }}
      />

      <AuthLayout
        type="Sports"
        title="Create your account"
        text="One free account lets you book cars and list your own."
      >
            <form
              onSubmit={handleRegister}
              className="grid gap-5"
            >
              <label className="block">
                <span className="mb-1.5 block text-base font-medium text-ink">
                  Full name
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="John Doe"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-base font-medium text-ink">
                  Email address
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-base font-medium text-ink">
                  Photo URL
                </span>
                <input
                  type="url"
                  name="photoURL"
                  placeholder="https://i.ibb.co/..."
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-base font-medium text-ink">
                  Password
                </span>
                <div className="relative">
                  <input
                    ref={passwordRef}
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={togglePassword}
                    aria-label="Show or hide password"
                    className="absolute right-0 top-0 grid size-12 cursor-pointer place-items-center text-soft transition hover:text-ink"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </label>

              <button
                type="submit"
                className="btn btn-paint w-full"
              >
                Create account
              </button>
            </form>

            <p className="my-5 text-center text-soft">
              or
            </p>

            <button
              type="button"
              onClick={handleGoogle}
              className="btn btn-line w-full"
            >
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="#FFC107"
                  d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"
                />
              </svg>
              Continue with Google
            </button>

            <p className="mt-6 text-center text-soft">
              Already have an account?{" "}
              <Link
                href="/login"
                className="link"
              >
                Log in
              </Link>
            </p>
      </AuthLayout>
    </>
  );
}
