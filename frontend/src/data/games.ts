export interface Game {
  id: number;
  title: string;
  image: string;
  owner: string;
  sizeGB: number;
}

export const games: Game[] = [
  {
    id: 1,
    title: "Counter-Strike 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg",
    owner: "Ahmed",
    sizeGB: 30,
  },
  {
    id: 2,
    title: "Dota 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/570/header.jpg",
    owner: "Omar",
    sizeGB: 60,
  },
  {
    id: 3,
    title: "PUBG: Battlegrounds",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg",
    owner: "Khaled",
    sizeGB: 40,
  },
  {
    id: 4,
    title: "Grand Theft Auto V",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg",
    owner: "Ahmed",
    sizeGB: 95,
  },
  {
    id: 5,
    title: "Apex Legends",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1172470/header.jpg",
    owner: "Sara",
    sizeGB: 56,
  },
  {
    id: 6,
    title: "Team Fortress 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/440/header.jpg",
    owner: "Omar",
    sizeGB: 15,
  },
  {
    id: 7,
    title: "Rust",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/252490/header.jpg",
    owner: "Khaled",
    sizeGB: 25,
  },
  {
    id: 8,
    title: "The Witcher 3: Wild Hunt",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/292030/header.jpg",
    owner: "Sara",
    sizeGB: 50,
  },
  {
    id: 9,
    title: "Elden Ring",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg",
    owner: "Ahmed",
    sizeGB: 60,
  },
  {
    id: 10,
    title: "Cyberpunk 2077",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg",
    owner: "Omar",
    sizeGB: 70,
  },
  {
    id: 11,
    title: "Left 4 Dead 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/550/header.jpg",
    owner: "Khaled",
    sizeGB: 13,
  },
  {
    id: 12,
    title: "Terraria",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/105600/header.jpg",
    owner: "Sara",
    sizeGB: 1,
  },
  {
    id: 13,
    title: "Red Dead Redemption 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg",
    owner: "Ahmed",
    sizeGB: 120,
  },
  {
    id: 14,
    title: "Stardew Valley",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/413150/header.jpg",
    owner: "Omar",
    sizeGB: 1,
  },
  {
    id: 15,
    title: "ARK: Survival Evolved",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/346110/header.jpg",
    owner: "Khaled",
    sizeGB: 150,
  },
];
