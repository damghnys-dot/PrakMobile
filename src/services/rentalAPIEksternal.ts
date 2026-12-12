import { PlayStationGame } from "../types/game";
import { delay } from "../utils/delay";

export async function fetchKatalogGame(): Promise<PlayStationGame[]> {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");

  if (!response.ok) {
    throw new Error("Gagal mengambil datadari server");
  }

  await delay(1000);

  const data: PlayStationGame[] = await response.json();

  const kataKunciPopuler = [
    "Grand Theft Auto",
    "God of War",
    "The Last of Us",
    "Spider-Man",
    "Red Dead Redemption",
    "Resident Evil",
    "Tekken",
    "Crash Bandicoot",
    "Ghost of Tsushima",
    "Horizon Zero Dawn",
  ];

  const gamePopuler = data.filter((game) =>
    kataKunciPopuler.some((kata) => game.name.includes(kata)),
  );

  return gamePopuler.slice(0, 10);
}



