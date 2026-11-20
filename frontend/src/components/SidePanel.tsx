import { Game } from "@/data/games";

interface SidePanelProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  maxSize: number;
  onMaxSizeChange: (value: number) => void;
  sizeLimit: number;
  games: Game[];
}

export default function SidePanel({
  searchQuery,
  onSearchChange,
  maxSize,
  onMaxSizeChange,
  sizeLimit,
  games,
}: SidePanelProps) {
  return (
    <aside className="w-full md:w-72 shrink-0 bg-[#1b2838] border-b md:border-b-0 md:border-r border-[#2a3f5f] p-5 md:h-screen md:sticky md:top-0 md:overflow-y-auto">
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

      <hr className="hidden md:block border-[#2a3f5f]" />

      {/* Game List (desktop only; on phones the grid already shows these) */}
      <ul className="hidden md:flex mt-4 flex-col gap-0.5">
        {games.map((game) => (
          <li
            key={game.id}
            className="flex items-center gap-2 px-2 py-1.5 text-[#8f98a0] text-sm border-b border-[#2a3f5f] hover:bg-[#2a3f5f] hover:text-white cursor-default"
          >
            <img
              src={game.image}
              alt={game.title}
              className="w-8 h-3.5 object-cover shrink-0"
            />
            <span className="truncate">{game.title}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
