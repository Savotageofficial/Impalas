import { Game } from "@/data/games";

interface SidePanelProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  maxSize: number;
  onMaxSizeChange: (value: number) => void;
  sizeLimit: number;
  owners: string[];
  selectedOwners: string[];
  onToggleOwner: (owner: string) => void;
  games: Game[];
  onGameSelect: (title: string) => void;
}

export default function SidePanel({
  searchQuery,
  onSearchChange,
  maxSize,
  onMaxSizeChange,
  sizeLimit,
  owners,
  selectedOwners,
  onToggleOwner,
  games,
  onGameSelect,
}: SidePanelProps) {
  return (
    <aside className="w-full md:w-72 shrink-0 bg-[#1b2838] border-b md:border-b-0 md:border-r border-[#2a3f5f] p-5 md:h-screen md:sticky md:top-0 md:overflow-y-auto">
      <a href="/" aria-label="Impalas home" className="group flex items-center gap-3 mb-7 pb-5 border-b border-[#2a3f5f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#66c0f4] rounded">
        <img src="/impalas-logo.webp" alt="" width={52} height={52} className="w-[52px] h-[52px] rounded-md object-cover ring-1 ring-[#3d5a78] transition-transform group-hover:scale-105" />
        <span className="text-2xl font-black tracking-tight text-white group-hover:text-[#66c0f4] transition-colors">Impalas</span>
      </a>
      <h2 className="text-white text-base font-semibold mb-5">Filters</h2>

      {/* Search */}
      <div className="mb-6">
        <label className="block text-[#8f98a0] text-xs uppercase tracking-wide mb-2">
          Search
        </label>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search games..."
          className="w-full bg-[#141d26] border border-[#2a3f5f] text-white text-base md:text-sm px-3 py-2 placeholder-[#4f5b66] focus:outline-none focus:border-[#66c0f4]"
        />
      </div>

      {/* Size Filter */}
      <div className="mb-6">
        <label className="block text-[#8f98a0] text-xs uppercase tracking-wide mb-2">
          Max Size: {maxSize} GB
        </label>
        <input
          type="range"
          min={1}
          max={sizeLimit}
          value={maxSize}
          onChange={(e) => onMaxSizeChange(Number(e.target.value))}
          className="w-full accent-[#66c0f4] cursor-pointer"
        />
        <div className="flex justify-between text-[#4f5b66] text-xs mt-1">
          <span>1 GB</span>
          <span>{sizeLimit} GB</span>
        </div>
      </div>

      {/* Owner Filter */}
      {owners.length > 0 && (
        <div className="mb-6">
          <span className="block text-[#8f98a0] text-xs uppercase tracking-wide mb-2">
            Owner
          </span>
          <div className="flex flex-col gap-2">
            {owners.map((owner) => (
              <label
                key={owner}
                className="flex items-center gap-2 text-[#8f98a0] text-sm cursor-pointer hover:text-white"
              >
                <input
                  type="checkbox"
                  checked={selectedOwners.includes(owner)}
                  onChange={() => onToggleOwner(owner)}
                  className="accent-[#66c0f4] w-4 h-4 cursor-pointer"
                />
                <span className="truncate">{owner}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <hr className="hidden md:block border-[#2a3f5f]" />

      {/* Game List (desktop only; on phones the grid already shows these) */}
      <ul className="hidden md:flex mt-4 flex-col gap-0.5">
        {games.map((game) => (
          <li
            key={game.id}
            className="border-b border-[#2a3f5f] hover:bg-[#2a3f5f]"
          >
            <button
              type="button"
              onClick={() => onGameSelect(game.title)}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-left text-[#8f98a0] text-sm hover:text-white cursor-pointer"
            >
              <img
                src={game.image}
                alt={game.title}
                className="w-8 h-3.5 object-cover shrink-0"
              />
              <span className="truncate">{game.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
