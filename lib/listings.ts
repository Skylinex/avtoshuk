import { promises as fs } from "fs";
import path from "path";

export type Listing = {
  id: string; title: string; price: number; brand: string; model: string;
  city: string; description: string; phone: string; top: boolean; createdAt: string;
};

const FILE = path.join(process.cwd(), "data", "listings.json");

export async function getListings(): Promise<Listing[]> {
  try {
    const list: Listing[] = JSON.parse(await fs.readFile(FILE, "utf8"));
    return list.sort((a, b) => Number(b.top) - Number(a.top) || b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function addListing(l: Omit<Listing, "id" | "createdAt" | "top">) {
  const list = await getListings();
  const item: Listing = { ...l, id: Date.now().toString(36), top: false, createdAt: new Date().toISOString() };
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify([item, ...list], null, 2));
  return item;
}
