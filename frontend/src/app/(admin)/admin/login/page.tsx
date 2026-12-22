"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, toApiError } from "@/lib/api";
import { Brand } from "@/components/site/Brand";
import { Field } from "@/components/forms/Field";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setIsSending(true);
    setError("");
    try {
      await api("/auth/login", "POST", form);
      router.replace("/admin");
    } catch (failure) {
      setError(toApiError(failure).message);
      setIsSending(false);
    }
  }
  return (
    <main className="login">
      <Brand />
      <h1>Club admin</h1>
      <form className="contact-form" onSubmit={submit}>
        <Field label="Email" name="email" type="email" autoComplete="username" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <button className="btn green" disabled={isSending}>
          {isSending ? "Signing in…" : "Sign in"}
        </button>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}
