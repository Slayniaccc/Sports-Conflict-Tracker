import { useEffect, useState } from "react";
import type { League, Team } from "../types/fixture";
import { LEAGUES } from "../lib/leagues";
import { filterTeams } from "../lib/teamSearch";
import { teamAbbr } from "../lib/teams";
import { getTeams } from "../api/teams";
import { getMe, setFavoriteTeam, type Me } from "../api/user";


type SaveStatus = "idle" | "saving" | "saved" | "error";



export default function FavoriteTeamPicker() {
    const [data, setData] = useState<{ me: Me; teams: Team[] } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [league, setLeague] = useState<League | null>(null);
  const [query, setQuery] = useState("");
  // undefined = no change; a team id or null = picked but not saved yet
  const [draft, setDraft] = useState<number | null | undefined>(undefined);
  const [status, setStatus] = useState<SaveStatus>("idle");


   useEffect(() => {
    let cancelled = false;
    Promise.all([getMe(), getTeams()])
      .then(([me, teams]) => {
        if (!cancelled) setData({ me, teams });
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

 if (loadFailed) {
    return <p role="alert" className="text-sm text-clash">Couldn't load teams. Try again in a moment.</p>;
  }
  if (!data) {
    return <p className="text-sm text-muted">Loading teams…</p>;
  }


   const savedId = data.me.favoriteTeamId || null;
  const selectedId = draft === undefined ? savedId : draft;
  const dirty = draft !== undefined && draft !== savedId;
  const savedTeam = data.teams.find((t) => t.id === savedId) ?? null;
  const selectedTeam = data.teams.find((t) => t.id === selectedId) ?? null;
  const shownLeague: League = league ?? (savedTeam?.league as League | undefined) ?? "NBA";
  const matches = filterTeams(data.teams, shownLeague, query);
  const saving = status === "saving";

  function choose(id: number | null | undefined) {
    setDraft(id);
    setStatus("idle");
  }

  async function handleSave() {
    setStatus("saving");
    try {
      await setFavoriteTeam(selectedId);
      setData((d) =>
        d && { ...d, me: { ...d.me, favoriteTeamId: selectedId ?? 0, favoriteTeamName: selectedTeam?.name ?? "" } },
      );
      setDraft(undefined);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }
return (
    <div>
      <p className="text-sm text-muted">
        {savedTeam ? (
          <>
            Currently <span className="font-semibold text-ink">{savedTeam.name}</span>. Their games get +15.
          </>
        ) : (
          "No favourite yet. Pick a team and its games get +15."
        )}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
          League
          <select
            value={shownLeague}
            onChange={(e) => setLeague(e.target.value as League)}
            className="h-11 rounded-xl border border-line bg-raised px-3 text-sm text-ink"
          >
            {LEAGUES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[200px] flex-1 flex-col gap-1.5 text-xs font-semibold text-muted">
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${shownLeague} teams`}
            className="h-11 rounded-xl border border-line bg-raised px-3 text-sm text-ink placeholder:text-muted"
          />
        </label>
      </div>

      <fieldset className="mt-4">
        <legend className="sr-only">{shownLeague} teams</legend>
        {matches.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            No {shownLeague} teams match “{query.trim()}”.
          </p>
        ) : (
          <ul className="max-h-[320px] overflow-y-auto rounded-xl border border-line-soft">
            {matches.map((team) => (
              <li key={team.id} className="border-t border-line-soft first:border-t-0">
                <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-raised has-checked:bg-raised">
                  <input
                    type="radio"
                    name="favorite-team"
                    value={team.id}
                    checked={selectedId === team.id}
                    onChange={() => choose(team.id)}
                    className="size-4 accent-accent"
                  />
                  <span aria-hidden="true" className="w-10 font-mono text-xs font-semibold text-muted">
                    {teamAbbr(team.name)}
                  </span>
                  <span className="text-sm font-semibold">{team.name}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || saving}
          className="h-11 rounded-full bg-accent px-5 text-sm font-bold text-bg disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        {dirty && (
          <button
            type="button"
            onClick={() => choose(undefined)}
            disabled={saving}
            className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink-2 transition-colors hover:border-muted hover:text-ink"
          >
            Cancel
          </button>
        )}
        {selectedId !== null && (
          <button
            type="button"
            onClick={() => choose(null)}
            disabled={saving}
            className="h-11 px-2 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            Remove favourite
          </button>
        )}
        <p role="status" className="text-sm">
          {dirty && !saving && (
            <span className="text-muted">{selectedTeam ? `Unsaved: ${selectedTeam.name}` : "Unsaved: no favourite"}</span>
          )}
          {status === "saved" && <span className="text-accent">Saved.</span>}
        </p>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-2 text-sm text-clash">
          Couldn't save. Try again.
        </p>
      )}
    </div>
  );
}