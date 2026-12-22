import { useId } from "react";

type Shared = { label: string; error?: string; hint?: string };

/** A labelled input that shows its error message underneath. */
export function Field({
  label,
  error,
  hint,
  ...input
}: Shared & React.ComponentProps<"input">) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? id + "-note" : undefined}
        {...input}
      />
      <FieldNote id={id} error={error} hint={hint} />
    </div>
  );
}
export function TextArea({
  label,
  error,
  hint,
  ...input
}: Shared & React.ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? id + "-note" : undefined}
        {...input}
      />
      <FieldNote id={id} error={error} hint={hint} />
    </div>
  );
}
function FieldNote({ id, error, hint }: { id: string } & Omit<Shared, "label">) {
  if (!error && !hint) return null;
  return (
    <small id={id + "-note"} className={error ? "field-error" : "field-hint"}>
      {error || hint}
    </small>
  );
}

/** Hidden from people. Bots fill it in, and the API then refuses the form. */
export function BotTrap() {
  return (
    <div className="bot-trap" aria-hidden="true">
      <label>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
