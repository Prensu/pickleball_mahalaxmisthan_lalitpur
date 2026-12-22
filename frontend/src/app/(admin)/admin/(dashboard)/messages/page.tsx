"use client";
import { useState } from "react";
import { api, type ContactMessage, type Subscriber } from "@/lib/api";
import { dateTimeLabel } from "@/lib/format";
import { adminError, useAdminData } from "@/components/admin/useAdminData";

export default function Messages() {
  const [limit, setLimit] = useState(25);
  const [actionError, setActionError] = useState("");
  const messages = useAdminData<ContactMessage[]>(`/contact?limit=${limit}`);
  const subscribers = useAdminData<Subscriber[]>("/subscribers?limit=100");
  const total = messages.meta?.total ?? 0;

  async function toggle(message: ContactMessage) {
    try {
      await api(`/contact/${message.id}`, "PATCH", { is_done: !message.is_done });
      setActionError("");
      messages.reload();
    } catch (failure) {
      setActionError(adminError(failure).message);
    }
  }

  return (
    <>
      <div className="admin-title">
        <h1>Messages</h1>
      </div>
      {(messages.error || actionError) && (
        <p className="form-error">{messages.error || actionError}</p>
      )}
      {messages.data?.length === 0 && (
        <p className="admin-empty">
          No messages yet. Membership and tournament questions show up here.
        </p>
      )}
      <ul className="admin-list messages">
        {messages.data?.map((message) => (
          <li key={message.id} className={message.is_done ? "is-done" : undefined}>
            <div>
              <strong>{message.name}</strong>
              <a href={`tel:+977${message.phone}`}>{message.phone}</a>
              <small>
                {message.topic}, {dateTimeLabel(message.created_at)}
              </small>
            </div>
            <p>{message.message}</p>
            <div className="admin-actions">
              <button className="btn plain" onClick={() => toggle(message)}>
                {message.is_done ? "Mark as open" : "Mark as done"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {total > limit && limit < 100 && (
        <button className="btn plain" onClick={() => setLimit(100)}>
          Show more
        </button>
      )}

      <h2 className="admin-subtitle">Newsletter</h2>
      {subscribers.error && <p className="form-error">{subscribers.error}</p>}
      {subscribers.data?.length === 0 && <p className="admin-empty">No subscribers yet.</p>}
      {!!subscribers.data?.length && (
        <label className="field admin-panel">
          {`Subscribers: ${subscribers.meta?.total ?? 0}${(subscribers.meta?.total ?? 0) > 100 ? " (newest 100 shown)" : ""}. Copy these into the Bcc line of an email.`}
          <textarea
            readOnly
            rows={4}
            value={subscribers.data.map((subscriber) => subscriber.email).join(", ")}
            onFocus={(event) => event.target.select()}
          />
        </label>
      )}
    </>
  );
}
