import { Game } from "@/data/games";

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  return (
    <div className="bg-[#1b2838] border border-[#2a3f5f] rounded-lg overflow-hidden">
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
    </div>
  );
}
