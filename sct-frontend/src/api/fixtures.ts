import type {League, ScoredFixture, TeamDetail} from "../types/fixture";
import { apiFetch } from "./config";

export async function getScoredFixtures(league: League): Promise<ScoredFixture[]>{
    const res = await apiFetch(`/api/fixtures/scored?league=${league}`);
      

    if(!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json();
}

export async function getTeamDetail(id: string| number): Promise<TeamDetail>{
    const res = await apiFetch(`/api/teams/${id}`);
    
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export async function getScoredFixture(id: string | number): Promise<ScoredFixture> {
  const res =  await apiFetch(`/api/fixtures/scored/${id}`);
  
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}