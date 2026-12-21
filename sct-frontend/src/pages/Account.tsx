import {useState, type ReactNode } from "react";
import DeleteAccountForm from "../components/DeleteAccountForm";
import { Link, Navigate, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import TopBar from "../components/TopBar";
import { useAuth } from "../contexts/useAuth";
import FavoriteTeamPicker from "../components/FavoriteTeamPicker";
import ChangePasswordForm from "../components/ChangePasswordForm";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[18px] border border-line bg-surface p-6">
      <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function Account() {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();
  const [leaving,setLeaving] = useState(false);

  if (!isLoggedIn) return <Navigate to={leaving ? "/" : "/login?next=/account"} replace />;

  function handleSignOut() {
   setLeaving(true);
   logout();
  }

  return (
    <div className="min-h-screen">
      <TopBar selectedLeague={null} onSelectLeague={(l) => navigate(`/?league=${l}`)} />
      <main className="mx-auto max-w-[720px] px-8 pb-16 pt-7">
        <Link
          to="/"
          className="mb-6 inline-flex h-11 items-center gap-2 text-sm font-semibold text-ink-2 transition-colors hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to fixtures
        </Link>

        <h1 className="font-display text-[clamp(40px,6vw,72px)] uppercase leading-[0.95]">Your account</h1>

        <div className="mt-8 flex flex-col gap-5">
          <Section title="Signed in as">
            <p className="truncate text-lg font-semibold">{user?.email}</p>
          </Section>
<Section title="Favourite team">
  <FavoriteTeamPicker />
</Section>


<Section title="Password">
  <ChangePasswordForm />
</Section>

          <Section title="Session">
            <p className="text-sm text-muted">Signing out removes your login from this browser.</p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-4 h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink-2 transition-colors hover:border-muted hover:text-ink"
            >
              Sign out
            </button>
          </Section>
          <Section title="Danger zone">
  <p className="mb-4 text-sm text-muted">
    This permanently deletes your account and your favourite team. It can't be undone.
  </p>
  <DeleteAccountForm onDeleted={handleSignOut} />
</Section>
        </div>
      </main>
    </div>
  );
}