import { useState, type SubmitEvent } from "react";
import Field from "./Field";
import { deleteAccount } from "../api/user";
import { errorMessage } from "../lib/errorMessage";

const CONFIRM_WORD = "DELETE";

/** onDeleted runs once the server has removed the account. The page decides where to go next. */
export default function DeleteAccountForm({ onDeleted }: { onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [word, setWord] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = password !== "" && word.trim() === CONFIRM_WORD;

  function cancel() {
    setOpen(false);
    setPassword("");
    setWord("");
    setError(null);
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!ready) return;
    setError(null);
    setDeleting(true);
    try {
      await deleteAccount(password);
      onDeleted();
    } catch (err) {
      setError(errorMessage(err, "Couldn't delete your account. Try again."));
      setDeleting(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-11 rounded-full border border-clash/50 px-5 text-sm font-semibold text-clash transition-colors hover:bg-clash/10"
      >
        Delete account
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Your password" type="password" autoComplete="current-password" required autoFocus
        value={password} onChange={(e) => setPassword(e.target.value)} />
      <Field label={`Type ${CONFIRM_WORD} to confirm`} type="text" autoComplete="off" autoCapitalize="characters" required
        value={word} onChange={(e) => setWord(e.target.value)} />

      {error && (
        <p role="alert" className="rounded-xl border border-clash/40 bg-clash/10 px-3.5 py-2.5 text-sm text-clash">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!ready || deleting}
          className="h-11 rounded-full bg-clash px-5 text-sm font-bold text-bg transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {deleting ? "Deleting…" : "Delete my account"}
        </button>
        <button
          type="button"
          onClick={cancel}
          disabled={deleting}
          className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink-2 transition-colors hover:border-muted hover:text-ink disabled:opacity-40"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}