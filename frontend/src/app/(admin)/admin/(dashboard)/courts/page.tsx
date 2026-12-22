"use client";
import { useState } from "react";
import { api, type ApiError, type Court } from "@/lib/api";
import { Field, TextArea } from "@/components/forms/Field";
import { adminError, useAdminData } from "@/components/admin/useAdminData";

export default function Courts() {
  const { data: courts, error, reload } = useAdminData<Court[]>("/courts/all");
  const [isAdding, setIsAdding] = useState(false);
  return (
    <>
      <div className="admin-title">
        <h1>Courts</h1>
        <button className="btn green" onClick={() => setIsAdding(!isAdding)}>
          {isAdding ? "Close" : "Add a court"}
        </button>
      </div>
      <p className="admin-hint">Changes appear on the public site within about a minute.</p>
      {error && <p className="form-error">{error}</p>}
      {isAdding && (
        <CourtForm
          order={(courts?.length ?? 0) + 1}
          onSaved={() => {
            setIsAdding(false);
            reload();
          }}
        />
      )}
      {courts?.map((court) => (
        <CourtForm key={court.id} court={court} order={court.sort_order} onSaved={reload} />
      ))}
    </>
  );
}

function CourtForm({
  court,
  order,
  onSaved,
}: {
  court?: Court;
  order: number;
  onSaved: () => void;
}) {
  const [error, setError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      ...Object.fromEntries(form),
      sort_order: Number(form.get("sort_order")),
      is_active: form.has("is_active"),
    };
    setError(null);
    setNotice("");
    try {
      if (court) await api(`/courts/${court.id}`, "PUT", body);
      else await api("/courts", "POST", body);
      setNotice("Saved.");
      onSaved();
    } catch (failure) {
      setError(adminError(failure));
    }
  }

  return (
    <form className="admin-panel admin-form" onSubmit={submit}>
      <Field
        label="Name"
        name="name"
        defaultValue={court?.name}
        required
        minLength={2}
        maxLength={80}
        error={error?.detail.name}
      />
      <Field
        label="Link name"
        name="slug"
        defaultValue={court?.slug}
        required
        pattern="[a-z0-9\-]{2,40}"
        title="Small letters, numbers and dashes"
        hint="Used in links: /book?court=garden"
        error={error?.detail.slug}
      />
      <label className="field">
        Drawing colour
        <select name="theme" defaultValue={court?.theme ?? "garden"}>
          <option value="garden">Green</option>
          <option value="center">Clay</option>
          <option value="terrace">Grey blue</option>
        </select>
      </label>
      <Field
        label="Order on the page"
        name="sort_order"
        type="number"
        min={0}
        max={100}
        defaultValue={order}
        required
      />
      <div className="full">
        <TextArea
          label="Description"
          name="description"
          defaultValue={court?.description}
          required
          minLength={2}
          maxLength={400}
          error={error?.detail.description}
        />
      </div>
      <label className="check">
        <input type="checkbox" name="is_active" defaultChecked={court?.is_active ?? true} />
        Open for booking
      </label>
      <button className="btn green">{court ? "Save" : "Add court"}</button>
      <p role="status" className={error ? "form-error full" : "admin-notice full"}>
        {error?.message ?? notice}
      </p>
    </form>
  );
}
