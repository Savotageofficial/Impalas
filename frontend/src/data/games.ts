export interface Game {
  id?: string | number;
  steam_url: string;
  title: string;
  image: string;
  owner: string;
  sizeGB: number;
}

export const games: Game[] = [
  {
    steam_url: "https://store.steampowered.com/app/730",
    title: "Counter-Strike 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg",
    owner: "Ahmed",
    sizeGB: 30,
  },
  {
    steam_url: "https://store.steampowered.com/app/570",
    title: "Dota 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/570/header.jpg",
    owner: "Omar",
    sizeGB: 60,
  },
  {
    steam_url: "https://store.steampowered.com/app/578080",
    title: "PUBG: Battlegrounds",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg",
    owner: "Khaled",
    sizeGB: 40,
  },
  {
    steam_url: "https://store.steampowered.com/app/271590",
    title: "Grand Theft Auto V",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg",
    owner: "Ahmed",
    sizeGB: 95,
  },
  {
    steam_url: "https://store.steampowered.com/app/1172470",
    title: "Apex Legends",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1172470/header.jpg",
    owner: "Sara",
    sizeGB: 56,
  },
  {
    steam_url: "https://store.steampowered.com/app/440",
    title: "Team Fortress 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/440/header.jpg",
    owner: "Omar",
    sizeGB: 15,
  },
  {
    steam_url: "https://store.steampowered.com/app/252490",
    title: "Rust",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/252490/header.jpg",
    owner: "Khaled",
    sizeGB: 25,
  },
  {
    steam_url: "https://store.steampowered.com/app/292030",
    title: "The Witcher 3: Wild Hunt",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/292030/header.jpg",
    owner: "Sara",
    sizeGB: 50,
  },
  {
    steam_url: "https://store.steampowered.com/app/1245620",
    title: "Elden Ring",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg",
    owner: "Ahmed",
    sizeGB: 60,
  },
  {
    steam_url: "https://store.steampowered.com/app/1091500",
    title: "Cyberpunk 2077",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg",
    owner: "Omar",
    sizeGB: 70,
  },
  {
    steam_url: "https://store.steampowered.com/app/550",
    title: "Left 4 Dead 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/550/header.jpg",
    owner: "Khaled",
    sizeGB: 13,
  },
  {
    steam_url: "https://store.steampowered.com/app/105600",
    title: "Terraria",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/105600/header.jpg",
    owner: "Sara",
    sizeGB: 1,
  },
  {
    steam_url: "https://store.steampowered.com/app/1174180",
    title: "Red Dead Redemption 2",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg",
    owner: "Ahmed",
    sizeGB: 120,
  },
  {
    steam_url: "https://store.steampowered.com/app/413150",
    title: "Stardew Valley",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/413150/header.jpg",
    owner: "Omar",
    sizeGB: 1,
  },
  {
    steam_url: "https://store.steampowered.com/app/346110",
    title: "ARK: Survival Evolved",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/346110/header.jpg",
    owner: "Khaled",
    sizeGB: 150,
  },
];
