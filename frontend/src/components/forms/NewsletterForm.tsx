"use client";
import { useState } from "react";
import { FaRegEnvelope } from "react-icons/fa";
import { api, toApiError } from "@/lib/api";
import { BotTrap } from "./Field";

export function NewsletterForm() {
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setIsSending(true);
    setNotice("");
    try {
      await api("/subscribers", "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setNotice("You’re on the list.");
    } catch (failure) {
      const error = toApiError(failure);
      setNotice(error.detail.email ? "Enter a valid email address." : error.message);
    }
    setIsSending(false);
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="footer-email">
        <FaRegEnvelope aria-hidden="true" />
        Get club news and tournament updates by email.
      </label>
      <div className="footer-subscribe">
        <input
          id="footer-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="your@email.com"
          required
        />
        <button type="submit" disabled={isSending}>
          Subscribe
        </button>
      </div>
      <BotTrap />
      <p role="status" className="footer-notice">
        {notice}
      </p>
    </form>
  );
}
