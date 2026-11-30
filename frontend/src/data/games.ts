export interface Game {
  id: number;
  steam_url: string;
  title: string;
  image: string;
  owner: string;
  sizeGB: number;
  visibility: boolean;
}

export const games: Game[] = [
];
