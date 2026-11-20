"use client";

import {useState, useMemo, useEffect} from "react";
import { Game } from "@/data/games";
import GameCard from "@/components/GameCard";
import SidePanel from "@/components/SidePanel";
import AddGameModal from "@/components/AddGameModal";


const API_URL = "https://impalas-api-seven.vercel.app";

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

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

  // One sidebar entry per game title, while the main grid keeps every owner record.
  const uniqueSidebarGames = useMemo(() => {
    const uniqueGames = new Map<string, Game>();

    for (const game of games) {
      const titleKey = game.title.trim().toLocaleLowerCase();
      if (!uniqueGames.has(titleKey)) {
        uniqueGames.set(titleKey, game);
      }
    }

    return Array.from(uniqueGames.values()).sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }, [games]);


  const handleAddGame = async (gameData: {
    title: string;
    image: string;
    owner: string;
    sizeGB: number;
    steam_url: string;
  }) => {
    const response = await fetch(`${API_URL}/games`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(gameData),
    });

    if (!response.ok) {
      throw new Error(`Failed to add game: HTTP ${response.status}`);
    }

    // Force refresh the page to load the new game
    window.location.reload();
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#171a21]">
      {/* Side Panel - Left */}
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

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <h1 className="text-white text-xl font-semibold">Steam Library</h1>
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
        <p className="text-[#8f98a0] text-sm mb-6">
          {filteredGames.length} game{filteredGames.length !== 1 ? "s" : ""} found
        </p>

        {filteredGames.length === 0 ? (
          <div className="text-[#4f5b66] text-sm mt-20 text-center">
            No games match your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-[#66c0f4] hover:bg-[#5ab0e0] text-[#171a21] rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#66c0f4] focus:ring-offset-2 focus:ring-offset-[#171a21]"
        aria-label="Add new game"
      >
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>

      {/* Add Game Modal */}
      <AddGameModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddGame}
      />
    </div>
  );
}
