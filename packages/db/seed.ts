import "dotenv/config";
import { subDays, subHours } from "date-fns";
import { BLOOD_GROUPS, COMPONENTS, SHELF_LIFE_DAYS, defaultExpiry, type BloodGroup, type Component } from "@haema/shared";
import { createDb } from "./src";
import { count } from "drizzle-orm";
import { bloodBanks, donations, inventoryUnits } from "./src/schema";

// Seeding deletes rows, so it must never touch production data.
if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed: NODE_ENV=production");
  process.exit(1);
}
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const db = createDb(url);

// Fictional demo centres in real Pune neighbourhoods (not real organisations).
const BANKS = [
  { name: "Haema Demo Blood Centre, Shivajinagar", address: "12 FC Road, Shivajinagar", latitude: 18.5308, longitude: 73.8475, openingHours: "Open 24 hours", donationOpens: "08:00", donationCloses: "20:00", slotCapacity: 6 },
  { name: "Haema Demo Blood Centre, Kothrud", address: "45 Karve Road, Kothrud", latitude: 18.5074, longitude: 73.8077, openingHours: "8 am – 8 pm", donationOpens: "09:00", donationCloses: "17:00", slotCapacity: 4 },
  { name: "Haema Demo Blood Centre, Hadapsar", address: "7 Solapur Road, Hadapsar", latitude: 18.5089, longitude: 73.926, openingHours: "9 am – 6 pm", donationOpens: "10:00", donationCloses: "16:00", slotCapacity: 2 },
  { name: "Haema Demo Blood Centre, Aundh", address: "3 ITI Road, Aundh", latitude: 18.5579, longitude: 73.8077, openingHours: "Open 24 hours", donationOpens: "08:00", donationCloses: "18:00", slotCapacity: 4 },
  { name: "Haema Demo Blood Centre, Camp", address: "21 MG Road, Camp", latitude: 18.5158, longitude: 73.8777, openingHours: "8 am – 10 pm", donationOpens: "09:00", donationCloses: "19:00", slotCapacity: 3 },
];

// Deterministic PRNG so every seed run produces the same demo data.
let state = 42;
const rand = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;

// Roughly real-world prevalence in India: O+ and B+ common, negatives rare.
const GROUP_WEIGHTS: Record<BloodGroup, number> = { "O+": 32, "B+": 31, "A+": 21, "AB+": 8, "O-": 2, "B-": 2, "A-": 2, "AB-": 2 };
const weightedGroup = (): BloodGroup => {
  let r = rand() * 100;
  for (const g of BLOOD_GROUPS) if ((r -= GROUP_WEIGHTS[g]) <= 0) return g;
  return "O+";
};

async function main() {
  const now = new Date();

  // Recorded donations are real history: never wipe them to reseed banks.
  const [recorded] = await db.select({ n: count() }).from(donations);
  if ((recorded?.n ?? 0) > 0) {
    console.error(`Refusing to reseed blood banks: ${recorded!.n} recorded donation(s) reference them.`);
    process.exit(1);
  }

  // Children first; inventory (and any appointments at demo banks) cascade from banks.
  await db.delete(inventoryUnits);
  await db.delete(bloodBanks);

  const banks = await db
    .insert(bloodBanks)
    .values(BANKS.map((b) => ({ ...b, city: "Pune", phone: "+91 20 0000 0000" })))
    .returning({ id: bloodBanks.id });

  const units: (typeof inventoryUnits.$inferInsert)[] = [];
  for (let i = 0; i < 200; i++) {
    const component: Component = pick(COMPONENTS);
    const shelf = SHELF_LIFE_DAYS[component];
    const bankId = pick(banks).id;
    const bloodGroup = weightedGroup();

    let collectedAt: Date;
    let status: "available" | "expired" = "available";
    if (i % 10 === 0) {
      // ~10%: expiring within 3 days.
      collectedAt = subHours(subDays(now, shelf), -Math.floor(rand() * 72));
    } else if (i % 10 === 1) {
      // ~10%: already past expiry (half already swept, half left for the sweep job to catch).
      collectedAt = subDays(now, shelf + 1 + Math.floor(rand() * 5));
      status = i % 20 === 1 ? "expired" : "available";
    } else {
      collectedAt = subDays(now, Math.floor(rand() * (shelf - 3)));
    }
    units.push({ bankId, bloodGroup, component, status, collectedAt, expiresAt: defaultExpiry(component, collectedAt) });
  }
  await db.insert(inventoryUnits).values(units);

  console.log(`Seeded ${banks.length} blood banks and ${units.length} inventory units (Pune).`);
  console.log("Users, donor profiles and requests were not touched; appointments at the old demo banks were removed with them.");
}

await main();
process.exit(0);
