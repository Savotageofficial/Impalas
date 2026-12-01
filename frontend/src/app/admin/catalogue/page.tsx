"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Game } from "@/data/games";

const API_URL = "https://impalas-api-seven.vercel.app";
const SESSION_KEY = "impalas_admin_session";

interface AdminSession {
  access_token: string;
  expires_at: number;
  username?: string;
  email?: string;
}
type SortOption = "az" | "large" | "small";

async function responseError(response: Response): Promise<string> {
  const body = await response.text();
  if (!body) return "Request failed (HTTP " + response.status + ")";
  try {
    const parsed = JSON.parse(body);
    if (typeof parsed.detail === "string") return parsed.detail;
    if (Array.isArray(parsed.detail)) return parsed.detail.map((item: { msg?: string }) => item.msg || "Invalid request").join(", ");
    return parsed.message || body;
  } catch { return body; }
}

export default function AdminCataloguePage() {
  const router = useRouter();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<"all" | "visible" | "hidden">("all");
  const [sort, setSort] = useState<SortOption>("az");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    router.replace("/admin");
  }, [router]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminSession;
        if (parsed.access_token && parsed.expires_at > Date.now()) setSession(parsed);
        else sessionStorage.removeItem(SESSION_KEY);
      }
    } catch { sessionStorage.removeItem(SESSION_KEY); }
    setSessionReady(true);
  }, []);

  const authorizedFetch = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!session || session.expires_at <= Date.now()) {
      logout();
      throw new Error("Your admin session has expired. Please log in again.");
    }
    const headers = new Headers(init.headers);
    headers.set("Authorization", "Bearer " + session.access_token);
    return fetch(API_URL + path, { ...init, headers });
  }, [session, logout]);

  const loadGames = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      const response = await authorizedFetch("/admin/games");
      if (!response.ok) throw new Error(await responseError(response));
      setGames((await response.json()) as Game[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the catalogue.");
    } finally { setLoading(false); }
  }, [session, authorizedFetch]);

  useEffect(() => {
    if (session) loadGames();
    else if (sessionReady) {
      setLoading(false);
      router.replace("/admin");
    }
  }, [session, sessionReady, loadGames, router]);

  const filteredGames = useMemo(() => {
    const query = search.trim().toLowerCase();
    return games
      .filter((game) => game.title.toLowerCase().includes(query))
      .filter((game) => visibility === "all" || (visibility === "visible" ? game.visibility : !game.visibility))
      .sort((a, b) => sort === "large" ? b.sizeGB - a.sizeGB || a.title.localeCompare(b.title) : sort === "small" ? a.sizeGB - b.sizeGB || a.title.localeCompare(b.title) : a.title.localeCompare(b.title));
  }, [games, search, visibility, sort]);

  const changeVisibility = async (game: Game) => {
    const next = !game.visibility;
    setUpdatingId(game.id);
    setError("");
    try {
      const path = "/admin/visible/" + encodeURIComponent(String(game.id)) + "?state=" + String(next);
      const response = await authorizedFetch(path, { method: "PATCH" });
      if (!response.ok) throw new Error(await responseError(response));
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update visibility.");
      setUpdatingId(null);
    }
  };

  if (!sessionReady) return <div className="min-h-screen bg-[#171a21] flex items-center justify-center text-[#9aa8b5]">Loading admin session...</div>;

  return (
    <div className="min-h-screen bg-[#171a21] text-[#c7d5e0]">
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 md:px-8 py-3 bg-[#0e141b] border-b border-[#263445]">
        <div className="flex flex-wrap items-center gap-6">
          <a href="/" aria-label="Impalas home" className="group flex items-center gap-3"><img src="/impalas-logo.jpg" alt="" width={40} height={40} className="w-10 h-10 rounded-md object-cover ring-1 ring-[#3d5a78]" /><span className="text-xl font-black tracking-tight text-white">Impalas</span></a>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0e141b] bg-[#66c0f4] px-2 py-1 rounded">Admin</span>
          <nav aria-label="Admin sections" className="flex items-center gap-2">
            <a href="/admin" className="text-sm text-[#9aa8b5] hover:text-white px-3 py-3">My Games</a>
            <a href="/admin/catalogue" className="text-sm font-semibold text-white px-3 py-3 border-b-2 border-[#66c0f4]">Catalogue</a>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold text-white">{session?.username || session?.email || "Administrator"}</div>
            <div className="text-xs text-[#9aa8b5]">{session?.email || ""}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#66c0f4] to-[#2a475e] flex items-center justify-center text-[#0e141b] font-bold border-2 border-[#3d5a78]">
            {(session?.username || session?.email || "A").charAt(0).toUpperCase()}
          </div>
          <button onClick={logout} className="text-sm text-[#9aa8b5] hover:text-white border border-[#3d5a78] rounded px-3 py-2">
            Sign out
          </button>
        </div>
      </header>

      <main className="px-5 md:px-8 py-7 flex flex-col gap-5">
        <div><h1 className="text-3xl font-bold text-white">Catalogue</h1><p className="text-sm text-[#9aa8b5] mt-2">All games across Impalas, including games hidden from the public library.</p></div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-[#1b2838] border border-[#263445] rounded-md p-4"><p className="text-xs uppercase tracking-wide text-[#9aa8b5]">Total games</p><p className="text-2xl font-bold text-white mt-1">{games.length}</p></div>
          <div className="bg-[#1b2838] border border-[#263445] rounded-md p-4"><p className="text-xs uppercase tracking-wide text-[#9aa8b5]">Visible</p><p className="text-2xl font-bold text-[#9bd8a5] mt-1">{games.filter((g) => g.visibility).length}</p></div>
          <div className="bg-[#1b2838] border border-[#263445] rounded-md p-4"><p className="text-xs uppercase tracking-wide text-[#9aa8b5]">Invisible</p><p className="text-2xl font-bold text-[#ff9999] mt-1">{games.filter((g) => !g.visibility).length}</p></div>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search all games..." className="flex-1 min-w-[220px] min-h-11 bg-[#101822] border border-[#34495f] rounded px-3 text-sm text-white outline-none focus:border-[#66c0f4]" />
          <select value={visibility} onChange={(e) => setVisibility(e.target.value as typeof visibility)} className="min-h-11 bg-[#101822] border border-[#34495f] rounded px-3 text-sm text-white"><option value="all">All visibility</option><option value="visible">Visible only</option><option value="hidden">Invisible only</option></select>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)} className="min-h-11 bg-[#101822] border border-[#34495f] rounded px-3 text-sm text-white"><option value="az">A–Z</option><option value="large">Largest first</option><option value="small">Smallest first</option></select>
        </div>
        {error && <div role="alert" className="text-sm text-[#ff9999] bg-[#2a1a1a] border border-[#7a3030] rounded p-3">{error}</div>}
        {loading ? <div className="text-center text-sm text-[#9aa8b5] py-16">Loading catalogue...</div> : filteredGames.length === 0 ? <div className="text-center text-sm text-[#9aa8b5] bg-[#1b2838] border border-dashed border-[#34495f] rounded-md py-16">No games match these filters.</div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filteredGames.map((game) => <button key={game.id} type="button" onClick={() => setSelectedGame(game)} className="text-left bg-[#1b2838] border border-[#2a3f5f] rounded-lg overflow-hidden flex flex-col hover:border-[#66c0f4] transition-colors focus:outline-none focus:ring-2 focus:ring-[#66c0f4]">
              <div className="relative h-32 bg-[#101822]"><img src={game.image} alt={game.title} className="w-full h-full object-cover" /><span className={"absolute top-2 left-2 text-xs font-semibold bg-[#0e141b]/90 px-2 py-1 rounded " + (game.visibility ? "text-[#9bd8a5]" : "text-[#ff9999]")}>{game.visibility ? "Visible" : "Invisible"}</span></div>
              <div className="p-4 flex-1 flex flex-col gap-2"><h2 className="text-base font-semibold text-white truncate" title={game.title}>{game.title}</h2><p className="text-xs text-[#9aa8b5]">{game.sizeGB} GB · Owner: {game.owner}</p><span className="mt-2 text-xs text-[#66c0f4]">View details →</span></div>
            </button>)}
          </div>
        )}
      </main>

      {selectedGame && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setSelectedGame(null)} role="dialog" aria-modal="true" aria-labelledby="catalogue-game-title">
        <div className="bg-[#1b2838] border border-[#2a3f5f] rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-4 border-b border-[#2a3f5f]"><h2 id="catalogue-game-title" className="text-white text-lg font-semibold">Game Details</h2><button type="button" onClick={() => setSelectedGame(null)} className="text-[#8f98a0] hover:text-white text-2xl leading-none p-1" aria-label="Close modal">×</button></div>
          <div className="p-4 space-y-4"><img src={selectedGame.image} alt={selectedGame.title} className="w-full h-40 object-cover rounded" />
            <div><p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Title</p><p className="text-white text-sm">{selectedGame.title}</p></div>
            <div><p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Owner</p><p className="text-white text-sm">{selectedGame.owner}</p></div>
            <div><p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Size</p><p className="text-white text-sm">{selectedGame.sizeGB} GB</p></div>
            <div><p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Steam URL</p><a href={selectedGame.steam_url} target="_blank" rel="noopener noreferrer" className="text-[#66c0f4] text-sm break-all hover:underline">{selectedGame.steam_url}</a></div>
            <div className="flex items-center justify-between gap-4 border-t border-[#2a3f5f] pt-4"><div><p className="text-white text-sm font-semibold">Public visibility</p><p className="text-xs text-[#9aa8b5] mt-1">{selectedGame.visibility ? "Visible on the public library." : "Hidden from the public library."}</p></div>
              <button type="button" role="switch" aria-checked={selectedGame.visibility} disabled={updatingId === selectedGame.id} onClick={() => changeVisibility(selectedGame)} className={"relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 " + (selectedGame.visibility ? "bg-[#4caf50]" : "bg-[#586675]")}><span className={"inline-block h-5 w-5 transform rounded-full bg-white transition-transform " + (selectedGame.visibility ? "translate-x-6" : "translate-x-1")} /></button>
            </div>
            {updatingId === selectedGame.id && <p className="text-xs text-[#9aa8b5]">Updating visibility...</p>}
          </div>
        </div>
      </div>}
    </div>
  );
}
