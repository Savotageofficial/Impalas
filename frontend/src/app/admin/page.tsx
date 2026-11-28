"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import AddGameModal from "@/components/AddGameModal";
import { Game } from "@/data/games";

const API_URL = "https://impalas-api-seven.vercel.app";
const SESSION_KEY = "impalas_admin_session";

interface AdminSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  email: string;
  username?: string;
}

type SortOption = "az" | "large" | "small";

async function responseError(response: Response): Promise<string> {
  const body = await response.text();
  if (!body) return `Request failed (HTTP ${response.status})`;
  try {
    const parsed = JSON.parse(body);
    if (typeof parsed.detail === "string") return parsed.detail;
    if (Array.isArray(parsed.detail)) {
      return parsed.detail.map((item: { msg?: string; [key: string]: unknown }) => item.msg || JSON.stringify(item)).join(", ");
    }
    return parsed.message || body;
  } catch {
    return body;
  }
}

export default function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [games, setGames] = useState<Game[]>([]);
  const [isLoadingGames, setIsLoadingGames] = useState(false);
  const [gamesError, setGamesError] = useState("");
  const [search, setSearch] = useState("");
  const [maxSize, setMaxSize] = useState(0);
  const [sort, setSort] = useState<SortOption>("az");
  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    setEmail("");
    setGames([]);
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AdminSession;
        if (parsed.access_token && parsed.expires_at > Date.now()) {
          setSession(parsed);
          setEmail(parsed.email || "");
        } else {
          sessionStorage.removeItem(SESSION_KEY);
        }
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    }
    setSessionReady(true);
  }, []);

  const loadGames = useCallback(async () => {
    setIsLoadingGames(true);
    setGamesError("");
    try {
      const response = await fetch(`${API_URL}/games`);
      if (!response.ok) throw new Error(await responseError(response));
      const data = (await response.json()) as Game[];
      setGames(data);
      setMaxSize(Math.max(0, ...data.map((game) => game.sizeGB)));
    } catch (error) {
      setGamesError(error instanceof Error ? error.message : "Could not load games.");
    } finally {
      setIsLoadingGames(false);
    }
  }, []);

  useEffect(() => {
    if (session) loadGames();
  }, [session, loadGames]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!response.ok) throw new Error(await responseError(response));

      const tokens = (await response.json()) as {
        access_token: string;
        refresh_token: string;
        expires_in: number;
        username: string;
      };
      const nextSession: AdminSession = {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: Date.now() + tokens.expires_in * 1000,
        email: email.trim(),
        username: tokens.username,
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
      setPassword("");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const authorizedFetch = async (path: string, init: RequestInit = {}) => {
    if (!session || session.expires_at <= Date.now()) {
      logout();
      throw new Error("Your admin session has expired. Please log in again.");
    }
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${session.access_token}`);
    return fetch(`${API_URL}${path}`, { ...init, headers });
  };

  const handleAddGame = async (gameData: {
    title: string;
    image: string;
    owner: string;
    sizeGB: number;
    steam_url: string;
  }) => {
    const response = await authorizedFetch("/admin/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(gameData),
    });
    if (!response.ok) throw new Error(await responseError(response));
    const created = (await response.json()) as Game;
    setGames((current) => [...current, created]);
    setMaxSize((current) => Math.max(current, created.sizeGB));
  };

  const handleDeleteGame = async (game: Game) => {
    if (!window.confirm(`Permanently delete "${game.title}" from the catalogue?`)) return;
    setDeletingId(game.id);
    setGamesError("");
    try {
      const response = await authorizedFetch(`/admin/${encodeURIComponent(String(game.id))}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(await responseError(response));
      setGames((current) => current.filter((item) => item.id !== game.id));
    } catch (error) {
      setGamesError(error instanceof Error ? error.message : "Could not delete this game.");
    } finally {
      setDeletingId(null);
    }
  };

  // Always scope the admin catalogue to the currently signed-in admin.
  const ownedGames = useMemo(
    () => games.filter((game) => game.owner === session?.username),
    [games, session?.username]
  );

  const filteredGames = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ownedGames
      .filter((game) => game.title.toLowerCase().includes(query) && game.sizeGB <= maxSize)
      .sort((a, b) => {
        if (sort === "large") return b.sizeGB - a.sizeGB || a.title.localeCompare(b.title);
        if (sort === "small") return a.sizeGB - b.sizeGB || a.title.localeCompare(b.title);
        return a.title.localeCompare(b.title);
      });
  }, [ownedGames, search, maxSize, sort]);

  if (!sessionReady) {
    return (
      <div className="min-h-screen bg-[#171a21] flex items-center justify-center text-[#9aa8b5]">
        Loading admin session...
      </div>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-[#171a21] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#1b2838] border border-[#263445] rounded-lg p-7 shadow-2xl">
          <a href="/" aria-label="Impalas home" className="flex items-center gap-3 mb-8 group">
            <img src="/impalas-logo.webp" alt="" width={52} height={52} className="w-[52px] h-[52px] rounded-md object-cover ring-1 ring-[#3d5a78]" />
            <span className="text-2xl font-black tracking-tight text-white group-hover:text-[#66c0f4] transition-colors">Impalas</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0e141b] bg-[#66c0f4] px-2 py-1 rounded">
              Admin
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Administrator login</h1>
          <p className="text-sm text-[#9aa8b5] mb-7">
            Sign in with your administrator Supabase credentials to manage the game catalogue.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs uppercase tracking-wide text-[#9aa8b5] mb-2">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-[#101822] border border-[#34495f] rounded px-3 py-3 text-white outline-none focus:border-[#66c0f4]"
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="block text-xs uppercase tracking-wide text-[#9aa8b5] mb-2">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-[#101822] border border-[#34495f] rounded px-3 py-3 text-white outline-none focus:border-[#66c0f4]"
                placeholder="Your password"
              />
            </div>
            {loginError && (
              <p role="alert" className="text-sm text-[#ff7777] bg-[#2a1a1a] border border-[#7a3030] rounded p-3">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-[#66c0f4] hover:bg-[#8bd0fa] disabled:opacity-60 text-[#0e141b] font-semibold rounded py-3 transition-colors"
            >
              {isLoggingIn ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <a href="/" className="block text-center text-sm text-[#9aa8b5] hover:text-[#66c0f4] mt-6">
            ← Back to Impalas Library
          </a>
        </div>
      </main>
    );
  }

  const visibleCount = ownedGames.length;

  return (
    <div className="min-h-screen bg-[#171a21] text-[#c7d5e0]">
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 md:px-8 py-3 bg-[#0e141b] border-b border-[#263445]">
        <div className="flex flex-wrap items-center gap-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0e141b] bg-[#66c0f4] px-2 py-1 rounded">
            Admin
          </span>
          <nav aria-label="Admin sections" className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white px-3 py-3 border-b-2 border-[#66c0f4]">
              Game visibility
            </span>
            <span aria-disabled="true" title="Not available in the current API" className="text-sm text-[#586675] px-3 py-3 cursor-not-allowed">
              Accounts
            </span>
            <span aria-disabled="true" title="Not available in the current API" className="text-sm text-[#586675] px-3 py-3 cursor-not-allowed">
              Activity
            </span>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold text-white">{session.username || email}</div>
            <div className="text-xs text-[#9aa8b5]">{email}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#66c0f4] to-[#2a475e] flex items-center justify-center text-[#0e141b] font-bold border-2 border-[#3d5a78]">
            {(session.username || email).charAt(0).toUpperCase() || "A"}
          </div>
          <button onClick={logout} className="text-sm text-[#9aa8b5] hover:text-white border border-[#3d5a78] rounded px-3 py-2">
            Sign out
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-7 px-5 md:px-8 py-7">
        <aside className="w-full lg:w-[260px] shrink-0 bg-[#1b2838] border border-[#263445] rounded-md p-5 h-fit flex flex-col gap-6">
          <a href="/" aria-label="Impalas home" className="group flex items-center gap-3 pb-5 border-b border-[#263445]">
            <img src="/impalas-logo.webp" alt="" width={52} height={52} className="w-[52px] h-[52px] rounded-md object-cover ring-1 ring-[#3d5a78]" />
            <span className="text-2xl font-black tracking-tight text-white group-hover:text-[#66c0f4] transition-colors">Impalas</span>
          </a>
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#9aa8b5]">Filters</h2>
          <div>
            <label htmlFor="admin-search" className="block text-sm text-[#c7d5e0] mb-2">Search</label>
            <input
              id="admin-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search games"
              className="w-full min-h-11 bg-[#101822] border border-[#34495f] rounded px-3 text-sm text-white outline-none focus:border-[#66c0f4]"
            />
          </div>
          <div>
            <label htmlFor="admin-size" className="block text-sm text-[#c7d5e0] mb-2">
              Max Size: {maxSize} GB
            </label>
            <input
              id="admin-size"
              type="range"
              min="0"
              max={Math.max(1, ...games.map((game) => game.sizeGB))}
              step="1"
              value={maxSize}
              onChange={(event) => setMaxSize(Number(event.target.value))}
              className="w-full accent-[#66c0f4]"
            />
            <div className="flex justify-between text-xs text-[#9aa8b5] mt-1">
              <span>0 GB</span><span>{Math.max(0, ...games.map((game) => game.sizeGB))} GB</span>
            </div>
          </div>
          <div>
            <label htmlFor="admin-sort" className="block text-sm text-[#c7d5e0] mb-2">Sort</label>
            <select
              id="admin-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className="w-full min-h-11 bg-[#101822] border border-[#34495f] rounded px-3 text-sm text-white outline-none focus:border-[#66c0f4]"
            >
              <option value="az">Sort: A–Z</option>
              <option value="large">Sort: Largest first</option>
              <option value="small">Sort: Smallest first</option>
            </select>
          </div>
          <div className="border-t border-[#263445] pt-4">
            <p className="text-xs text-[#9aa8b5] uppercase tracking-wide mb-2">Catalogue</p>
            <p className="text-sm text-white">{visibleCount} games</p>
          </div>
        </aside>

        <main className="flex-1 min-w-0 flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Game visibility</h1>
              <p className="text-sm text-[#9aa8b5] mt-2">
                Review and manage the games you own.
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="min-h-11 px-5 rounded bg-[#66c0f4] hover:bg-[#8bd0fa] text-[#0e141b] text-sm font-semibold transition-colors"
            >
              + Add game
            </button>
          </div>

          <div className="border-y border-[#263445] py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-white">Your games · {ownedGames.length} games</span>
            <span className="text-sm text-[#9aa8b5]">{filteredGames.length} games found</span>
          </div>

          <div className="bg-[#202c3a] border border-[#3d5a78] rounded-md p-4 flex gap-3">
            <span className="text-[#66c0f4] text-lg" aria-hidden="true">ⓘ</span>
            <div>
              <p className="text-sm font-semibold text-white">Visibility controls are not exposed by the current API</p>
              <p className="text-xs leading-relaxed text-[#9aa8b5] mt-1">
                The supplied API schema has no visibility field or update endpoint. Games listed here are treated as public; deleting a game permanently removes it from the catalogue.
              </p>
            </div>
          </div>

          {gamesError && (
            <div role="alert" className="text-sm text-[#ff9999] bg-[#2a1a1a] border border-[#7a3030] rounded p-3">
              {gamesError}
            </div>
          )}

          {isLoadingGames ? (
            <div className="text-center text-sm text-[#9aa8b5] py-16">Loading catalogue...</div>
          ) : filteredGames.length === 0 ? (
            <div className="text-center text-sm text-[#9aa8b5] bg-[#1b2838] border border-dashed border-[#34495f] rounded-md py-16">
              No games belonging to your account match these filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {filteredGames.map((game) => (
                <article
                  key={game.id}
                  className="relative bg-[#1b2838] border border-[#2a3f5f] rounded-lg overflow-hidden flex flex-col cursor-pointer hover:border-[#66c0f4] transition-colors"
                >
                  <a
                    href={game.steam_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${game.title} on Steam`}
                    className="absolute inset-0 z-0 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#66c0f4]"
                  />
                  <div className="relative z-10 pointer-events-none flex flex-col flex-1">
                  <div className="relative h-32 bg-[#101822]">
                    <img src={game.image} alt={game.title} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 text-xs font-semibold bg-[#0e141b]/90 text-[#9bd8a5] px-2 py-1 rounded">
                      Public
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-white truncate" title={game.title}>{game.title}</h2>
                      <p className="text-xs text-[#9aa8b5] mt-1">{game.sizeGB} GB · Owner: {game.owner}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3">
                      
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDeleteGame(game);
                        }}
                        disabled={deletingId === game.id}
                        className="relative z-20 pointer-events-auto text-xs font-semibold text-[#ff8585] hover:text-white border border-[#7a3030] hover:bg-[#7a3030] rounded px-3 py-2 disabled:opacity-50"
                      >
                        {deletingId === game.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>

      <AddGameModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddGame}
      />
    </div>
  );
}
