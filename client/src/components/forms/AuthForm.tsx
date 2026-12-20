"use client";

import { AUTH_API_BASE_URL, setAuthToken } from "@/lib/auth";
import { api } from "@/state/api";
import { useAppDispatch } from "@/state/redux";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

type AuthMode = "signin" | "signup";
type UserRole = "tenant" | "manager";

type AuthResponse = {
  token?: string;
  user?: {
    role?: UserRole;
  };
  error?: string;
};

const AuthForm = ({ mode }: { mode: AuthMode }) => {
  const isSignup = mode === "signup";
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("tenant");
  const [managerInviteCode, setManagerInviteCode] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (isSignup && password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${AUTH_API_BASE_URL}/${isSignup ? "signup" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isSignup
              ? {
                  name,
                  email,
                  password,
                  role,
                  managerInviteCode,
                  termsAccepted,
                }
              : { email, password }
          ),
        }
      );

      const result = (await response.json()) as AuthResponse;
      if (!response.ok) {
        throw new Error(result.error || "Authentication failed.");
      }

      if (
        typeof result.token !== "string" ||
        (result.user?.role !== "tenant" && result.user?.role !== "manager")
      ) {
        throw new Error("Authentication service returned an invalid response.");
      }

      setAuthToken(result.token);
      dispatch(api.util.resetApiState());
      toast.success(isSignup ? "Account created." : "Signed in.");
      router.replace(
        result.user.role === "manager"
          ? "/managers/properties"
          : "/tenants/favorites"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to authenticate."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
      <h1 className="mb-6 text-2xl font-bold text-primary-800">
        {isSignup ? "Create your account" : "Sign in"}
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {isSignup && (
          <>
            <label className="block space-y-1">
              <span>Name</span>
              <input
                autoComplete="name"
                className="w-full rounded-md border p-3"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
            <label className="block space-y-1">
              <span>Account type</span>
              <select
                className="w-full rounded-md border p-3"
                onChange={(event) => setRole(event.target.value as UserRole)}
                value={role}
              >
                <option value="tenant">Tenant</option>
                <option value="manager">Manager</option>
              </select>
            </label>
            {role === "manager" && (
              <label className="block space-y-1">
                <span>Manager invite code</span>
                <input
                  autoComplete="off"
                  className="w-full rounded-md border p-3"
                  onChange={(event) => setManagerInviteCode(event.target.value)}
                  required
                  value={managerInviteCode}
                />
              </label>
            )}
          </>
        )}
        <label className="block space-y-1">
          <span>Email</span>
          <input
            autoComplete="email"
            className="w-full rounded-md border p-3"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label className="block space-y-1">
          <span>Password</span>
          <input
            autoComplete={isSignup ? "new-password" : "current-password"}
            className="w-full rounded-md border p-3"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        {isSignup && (
          <>
            <label className="block space-y-1">
              <span>Confirm password</span>
              <input
                autoComplete="new-password"
                className="w-full rounded-md border p-3"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>
            <label className="flex items-start gap-2">
              <input
                checked={termsAccepted}
                className="mt-1"
                onChange={(event) => setTermsAccepted(event.target.checked)}
                required
                type="checkbox"
              />
              <span>I accept the terms and conditions.</span>
            </label>
          </>
        )}
        <button
          className="w-full rounded-md bg-primary-700 p-3 font-semibold text-white disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? "Please wait..."
            : isSignup
              ? "Create account"
              : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-gray-600">
        {isSignup ? "Already have an account?" : "Need an account?"}{" "}
        <a
          className="font-semibold text-primary-700 underline"
          href={isSignup ? "/signin" : "/signup"}
        >
          {isSignup ? "Sign in" : "Sign up"}
        </a>
      </p>
    </section>
  );
};

export default AuthForm;
