"use client";

import { useState, useEffect, useRef } from "react";

interface SteamGame {
  id: number;
  name: string;
}

interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (gameData: {
    title: string;
    image: string;
    owner: string;
    sizeGB: number;
    steam_url: string;
  }) => Promise<void>;
}

export default function AddGameModal({
  isOpen,
  onClose,
  onSubmit,
}: AddGameModalProps) {
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("");
  const [sizeGB, setSizeGB] = useState("");
  const [selectedGame, setSelectedGame] = useState<SteamGame | null>(null);
  const [searchResults, setSearchResults] = useState<SteamGame[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSelectingGame = useRef(false);

  // Search Steam games as user types
  useEffect(() => {
    const timer = setTimeout(async () => {
      // Don't search if we're in the process of selecting a game
      if (isSelectingGame.current) {
        return;
      }
      if (title.length < 2) {
        setSearchResults([]);
        setShowDropdown(false);
        return;
      }

      try {
        // Using our server-side API route to avoid CORS issues
        const response = await fetch(
          `/api/steam-search?term=${encodeURIComponent(title)}`
        );
        const data = await response.json();
        if (data.items) {
          setSearchResults(data.items.slice(0, 10));
          setShowDropdown(true);
        }
      } catch (err) {
        console.error("Search failed:", err);
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [title]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Don't close if we're in the process of selecting a game
      if (isSelectingGame.current) {
        return;
      }
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleGameSelect = (game: SteamGame) => {
    isSelectingGame.current = true;
    setSelectedGame(game);
    setTitle(game.name);
    setSearchResults([]);
    setShowDropdown(false);
    console.log(game);
    // Reset the flag after a short delay to allow state updates
    setTimeout(() => {
      isSelectingGame.current = false;
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedGame) {
      setError("Please select a game from the search results");
      return;
    }
    if (!owner.trim()) {
      setError("Please enter an owner name");
      return;
    }
    if (!sizeGB || isNaN(Number(sizeGB)) || Number(sizeGB) <= 0) {
      setError("Please enter a valid size in GB");
      return;
    }

    setIsLoading(true);

    try {
      const imageUrl = `https://cdn.akamai.steamstatic.com/steam/apps/${selectedGame.id}/header.jpg`;
      await onSubmit({
        title: selectedGame.name,
        image: imageUrl,
        owner: owner.trim(),
        sizeGB: Number(sizeGB),
        steam_url: `https://store.steampowered.com/app/${selectedGame.id}`,
      });
      onClose();
      // Reset form
      setTitle("");
      setOwner("");
      setSizeGB("");
      setSelectedGame(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add game");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="bg-[#1b2838] border border-[#2a3f5f] rounded-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#2a3f5f]">
          <h2 id="modal-title" className="text-white text-lg font-semibold">
            Add New Game
          </h2>
          <button
            onClick={onClose}
            className="text-[#8f98a0] hover:text-white text-2xl leading-none p-1"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Title with Search */}
          <div>
            <label
              htmlFor="title"
              className="block text-[#8f98a0] text-xs uppercase tracking-wide mb-2"
            >
              Game Title (Search Steam)
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onFocus={() => !isSelectingGame.current && title.length >= 2 && setShowDropdown(true)}
                placeholder="Search for a game on Steam..."
                className="w-full bg-[#141d26] border border-[#2a3f5f] text-white text-base md:text-sm px-3 py-2 placeholder-[#4f5b66] focus:outline-none focus:border-[#66c0f4] rounded"
                autoComplete="off"
                aria-autocomplete="list"
                aria-controls="game-search-results"
                aria-expanded={showDropdown && searchResults.length > 0}
              />
              {showDropdown && searchResults.length > 0 && (
                <div
                  ref={dropdownRef}
                  id="game-search-results"
                  className="absolute z-10 w-full mt-1 bg-[#1b2838] border border-[#2a3f5f] rounded-b-lg shadow-lg max-h-60 overflow-y-auto"
                  role="listbox"
                >
                  {searchResults.map((game, index) => (
                    <button
                      key={`${game.id}-${index}`}
                      type="button"
                      onClick={() => handleGameSelect(game)}
                      className="w-full text-left px-3 py-2 text-white text-sm hover:bg-[#2a3f5f]"
                      role="option"
                    >
                      <span className="truncate">{game.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {selectedGame && (
              <p className="text-[#66c0f4] text-xs mt-1">
                Selected: {selectedGame.name} (AppID: {selectedGame.id})
              </p>
            )}
          </div>

          {/* Owner */}
          <div>
            <label
              htmlFor="owner"
              className="block text-[#8f98a0] text-xs uppercase tracking-wide mb-2"
            >
              Owner
            </label>
            <input
              id="owner"
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Enter owner name"
              className="w-full bg-[#141d26] border border-[#2a3f5f] text-white text-base md:text-sm px-3 py-2 placeholder-[#4f5b66] focus:outline-none focus:border-[#66c0f4] rounded"
            />
          </div>

          {/* Size GB */}
          <div>
            <label
              htmlFor="sizeGB"
              className="block text-[#8f98a0] text-xs uppercase tracking-wide mb-2"
            >
              Size (GB)
            </label>
            <input
              id="sizeGB"
              type="number"
              value={sizeGB}
              onChange={(e) => setSizeGB(e.target.value)}
              placeholder="Enter size in GB"
              min="1"
              className="w-full bg-[#141d26] border border-[#2a3f5f] text-white text-base md:text-sm px-3 py-2 placeholder-[#4f5b66] focus:outline-none focus:border-[#66c0f4] rounded"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-[#ff4444] text-sm p-2 bg-[#2a1a1a] border border-[#ff4444]/30 rounded">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !selectedGame || !owner.trim() || !sizeGB}
            className="w-full bg-[#66c0f4] hover:bg-[#5ab0e0] disabled:bg-[#2a3f5f] disabled:cursor-not-allowed text-[#171a21] font-semibold py-2 px-4 rounded transition-colors"
          >
            {isLoading ? "Adding..." : "Add Game"}
          </button>
        </form>
      </div>
    </div>
  );
}