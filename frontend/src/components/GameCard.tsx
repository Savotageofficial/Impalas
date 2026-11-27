"use client";

import { useState } from "react";
import { Game } from "@/data/games";

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="block w-full text-left bg-[#1b2838] border border-[#2a3f5f] rounded-lg overflow-hidden hover:border-[#66c0f4] transition-colors focus:outline-none focus:ring-2 focus:ring-[#66c0f4]"
        aria-label={`View ${game.title} details`}
      >
        <img
          src={game.image}
          alt={game.title}
          className="w-full h-36 object-cover"
        />
        <div className="p-3">
          <h3 className="text-white text-sm font-medium truncate mb-2">
            {game.title}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-[#8f98a0] text-xs">Owner: {game.owner}</span>
            <span className="text-[#8f98a0] text-xs">{game.sizeGB} GB</span>
          </div>
        </div>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`game-details-title-${game.id}`}
        >
          <div
            className="bg-[#1b2838] border border-[#2a3f5f] rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-[#2a3f5f]">
              <h2
                id={`game-details-title-${game.id}`}
                className="text-white text-lg font-semibold"
              >
                Game Details
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[#8f98a0] hover:text-white text-2xl leading-none p-1"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <div className="p-4 space-y-4">
              <img
                src={game.image}
                alt={game.title}
                className="w-full h-40 object-cover rounded"
              />
              <div>
                <p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Title</p>
                <p className="text-white text-sm">{game.title}</p>
              </div>
              <div>
                <p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Owner</p>
                <p className="text-white text-sm">{game.owner}</p>
              </div>
              <div>
                <p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Size</p>
                <p className="text-white text-sm">{game.sizeGB} GB</p>
              </div>
              <div>
                <p className="text-[#8f98a0] text-xs uppercase tracking-wide mb-1">Steam URL</p>
                <a
                  href={game.steam_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#66c0f4] text-sm break-all hover:underline"
                >
                  {game.steam_url}
                </a>
              </div>
              <p className="text-xs text-[#8f98a0]">
                Game management actions are available from the admin page.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
