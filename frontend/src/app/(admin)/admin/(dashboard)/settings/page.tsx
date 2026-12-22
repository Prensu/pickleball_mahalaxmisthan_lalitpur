"use client";
import { useState } from "react";
import { api, type ApiError, type ClubSettings } from "@/lib/api";
import { durationLabel } from "@/lib/format";
import { Field } from "@/components/forms/Field";
import { adminError, useAdminData } from "@/components/admin/useAdminData";

export default function Settings() {
  const { data: settings, error: loadError } = useAdminData<ClubSettings>("/settings");
  const [error, setError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setNotice("");
    try {
      await api("/settings", "PUT", {
        ...Object.fromEntries(form),
        price_per_hour: Number(form.get("price_per_hour")),
        slot_minutes: Number(form.get("slot_minutes")),
        max_days_ahead: Number(form.get("max_days_ahead")),
      });
      setNotice("Saved. The public site updates within about a minute.");
    } catch (failure) {
      setError(adminError(failure));
    }
  }

  return (
    <>
      <div className="admin-title">
        <h1>Settings</h1>
      </div>
      <p className="admin-hint">
        New prices and hours apply to new bookings. Existing bookings stay as they are.
      </p>
      {loadError && <p className="form-error">{loadError}</p>}
      {settings && (
        <form className="admin-panel admin-form" onSubmit={submit}>
          <Field
            label="Price per hour (NPR)"
            name="price_per_hour"
            type="number"
            min={0}
            max={100000}
            defaultValue={settings.price_per_hour}
            required
          />
          <label className="field">
            Session length
            <select name="slot_minutes" defaultValue={settings.slot_minutes}>
              {[30, 60, 90, 120].map((minutes) => (
                <option key={minutes} value={minutes}>
                  {durationLabel(minutes)}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Opens"
            name="open_time"
            type="time"
            defaultValue={settings.open_time}
            required
          />
          <Field
            label="Closes"
            name="close_time"
            type="time"
            defaultValue={settings.close_time}
            required
          />
          <Field
            label="Days ahead people can book"
            name="max_days_ahead"
            type="number"
            min={1}
            max={180}
            defaultValue={settings.max_days_ahead}
            required
          />
          <div className="full">
            <Field
              label="Notice at the top of the site (optional)"
              name="announcement"
              maxLength={200}
              defaultValue={settings.announcement}
              placeholder="Courts are closed on Saturday because of rain."
            />
          </div>
          <button className="btn green">Save settings</button>
          <p role="status" className={error ? "form-error full" : "admin-notice full"}>
            {error ? Object.values(error.detail)[0] || error.message : notice}
          </p>
        </form>
      )}
    </>
  );
}
