import { useState, type SubmitEvent } from "react";
import Field from "./Field";
import { changePassword } from "../api/user";
import { useAuth } from "../contexts/useAuth";
import { errorMessage } from "../lib/errorMessage";

const MIN_LENGTH = 8;

export default function ChangePasswordForm() {
  const { user, login } = useAuth();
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
     const token = await changePassword(current, next);
     if (user) login(user, token);
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {

setError(errorMessage(err, "Couldn't change your password. Try again."));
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
          {done && "Password changed. Other devices have been signed out."}
        </p>
      </div>
    </form>
  );
}