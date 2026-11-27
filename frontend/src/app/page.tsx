"use client";

import { useState, useMemo, useEffect } from "react";
import { Game } from "@/data/games";
import GameCard from "@/components/GameCard";
import SidePanel from "@/components/SidePanel";

const API_URL = "https://impalas-api-seven.vercel.app";

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [maxSize, setMaxSize] = useState(0);
  const [selectedOwners, setSelectedOwners] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<"alphabetical" | "size-desc" | "size-asc">("alphabetical");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/games`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Game[]) => {
        setGames(data);
        setMaxSize(Math.max(0, ...data.map((g) => g.sizeGB)));
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const sizeLimit = useMemo(
    () => Math.max(0, ...games.map((g) => g.sizeGB)),
    [games]
  );
  const owners = useMemo(
    () => Array.from(new Set(games.map((g) => g.owner))).sort(),
    [games]
  );

  const handleToggleOwner = (owner: string) => {
    setSelectedOwners((prev) =>
      prev.includes(owner) ? prev.filter((o) => o !== owner) : [...prev, owner]
    );
  };

  const filteredGames = useMemo(() => {
    return games
      .filter((game) => {
        const matchesSearch = game.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const matchesSize = game.sizeGB <= maxSize;
        const matchesOwner =
          selectedOwners.length === 0 || selectedOwners.includes(game.owner);
        return matchesSearch && matchesSize && matchesOwner;
      })
      .sort((a, b) => {
        if (sortOption === "size-desc") {
          return b.sizeGB - a.sizeGB || a.title.localeCompare(b.title);
        }
        if (sortOption === "size-asc") {
          return a.sizeGB - b.sizeGB || a.title.localeCompare(b.title);
        }
        return a.title.localeCompare(b.title);
      });
  }, [games, searchQuery, maxSize, selectedOwners, sortOption]);

  // One sidebar entry per title; the grid keeps every owner record.
  const uniqueSidebarGames = useMemo(() => {
    const uniqueGames = new Map<string, Game>();

    for (const game of games) {
      const titleKey = game.title.trim().toLocaleLowerCase();
      if (!uniqueGames.has(titleKey)) uniqueGames.set(titleKey, game);
    }

    return Array.from(uniqueGames.values()).sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }, [games]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#171a21]">
      <SidePanel
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        maxSize={maxSize}
        onMaxSizeChange={setMaxSize}
        sizeLimit={sizeLimit}
        owners={owners}
        selectedOwners={selectedOwners}
        onToggleOwner={handleToggleOwner}
        games={uniqueSidebarGames}
        onGameSelect={setSearchQuery}
      />

      <main className="flex-1 min-w-0 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <div>
            <h1 className="text-white text-xl font-semibold">Steam Library</h1>
            <p className="text-[#8f98a0] text-sm mt-1">
              {filteredGames.length} game{filteredGames.length !== 1 ? "s" : ""} found
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/admin"
              className="text-sm text-[#8f98a0] hover:text-[#66c0f4] transition-colors"
            >
              Admin
            </a>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as "alphabetical" | "size-desc" | "size-asc")}
              aria-label="Sort games"
              className="bg-[#1b2838] border border-[#2a3f5f] text-white text-sm rounded-md px-3 py-2 focus:outline-none focus:border-[#66c0f4]"
            >
              <option value="alphabetical">Sort: A–Z</option>
              <option value="size-desc">Sort: Largest first</option>
              <option value="size-asc">Sort: Smallest first</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-[#8f98a0] text-sm mt-20 text-center">Loading games...</div>
        ) : error ? (
          <div className="text-[#ff7777] text-sm mt-20 text-center">
            Could not load games: {error}
          </div>
        ) : filteredGames.length === 0 ? (
          <div className="text-[#4f5b66] text-sm mt-20 text-center">
            No games match your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
