import { useState, type SubmitEvent } from "react";
import Field from "./Field";
import { changePassword } from "../api/user";

const MIN_LENGTH = 8;

export default function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);

    if (next.length < MIN_LENGTH) {
      setError(`New password must be at least ${MIN_LENGTH} characters.`);
      return;
    }
    if (next !== confirm) {
      setError("New passwords don't match.");
      return;
    }

    setSaving(true);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(message && !message.startsWith("HTTP ") ? message : "Couldn't change your password. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Current password" type="password" autoComplete="current-password" required
        value={current} onChange={(e) => setCurrent(e.target.value)} />
      <Field label="New password" type="password" autoComplete="new-password" required minLength={MIN_LENGTH}
        value={next} onChange={(e) => setNext(e.target.value)} />
      <Field label="Confirm new password" type="password" autoComplete="new-password" required
        value={confirm} onChange={(e) => setConfirm(e.target.value)} />

      {error && (
        <p role="alert" className="rounded-xl border border-clash/40 bg-clash/10 px-3.5 py-2.5 text-sm text-clash">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink-2 transition-colors hover:border-muted hover:text-ink disabled:opacity-40"
        >
          {saving ? "Changing…" : "Change password"}
        </button>
        <p role="status" className="text-sm text-accent">
          {done && "Password changed."}
        </p>
      </div>
    </form>
  );
}