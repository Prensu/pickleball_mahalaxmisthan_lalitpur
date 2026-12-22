"use client";
import { useState } from "react";
import { api, toApiError, type ApiError, type ContactInput } from "@/lib/api";
import { BotTrap, Field, TextArea } from "./Field";

export function ContactForm({
  topic,
  label,
  placeholder,
}: {
  topic: ContactInput["topic"];
  label: string;
  placeholder: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<ApiError | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    setError(null);
    try {
      await api("/contact", "POST", { topic, ...fields });
      setState("sent");
    } catch (failure) {
      setError(toApiError(failure));
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <p role="status" className="form-done">
        Message sent. The club will call or text you back.
      </p>
    );
  }
  return (
    <form className="contact-form" onSubmit={submit}>
      <Field
        label="Name"
        name="name"
        autoComplete="name"
        required
        minLength={2}
        maxLength={80}
        error={error?.detail.name}
      />
      <Field
        label="Mobile number"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="98XXXXXXXX"
        required
        maxLength={24}
        error={error?.detail.phone}
      />
      <TextArea
        label="Message"
        name="message"
        placeholder={placeholder}
        required
        minLength={5}
        maxLength={1000}
        error={error?.detail.message}
      />
      <BotTrap />
      <button className="btn lime" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : label}
      </button>
      {error && (
        <p role="alert" className="form-error">
          {error.message}
        </p>
      )}
    </form>
  );
}
