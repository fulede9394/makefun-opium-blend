// Kitchen ledger for a small coffee-vanilla blend.
// Weights live in one table so the batch arithmetic can be checked
// before anything is written out.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Weighing = { material: string; grams: number };

const concentrate: Weighing[] = [
  { material: "vanilla absolute", grams: 1.2 },
  { material: "coffee CO2 extract", grams: 0.9 },
  { material: "patchouli essential oil", grams: 0.9 },
  { material: "cedarwood essential oil", grams: 0.9 },
  { material: "pear accord, 10% in DPG", grams: 0.75 },
  { material: "jasmine absolute", grams: 0.6 },
  { material: "orange blossom absolute", grams: 0.45 },
  { material: "pink pepper essential oil", grams: 0.3 },
];

const alcoholGrams = 24.0;

function totalOf(rows: Weighing[]): number {
  return rows.reduce((sum, row) => sum + row.grams, 0);
}

function ledgerLine(row: Weighing): string {
  return `${row.material} ${row.grams.toFixed(2)} g`;
}

const concentrateGrams = totalOf(concentrate);
const batchGrams = concentrateGrams + alcoholGrams;
const strength = Math.round((concentrateGrams / batchGrams) * 100);

if (Math.abs(concentrateGrams - 6) > 0.001) {
  throw new Error(`concentrate should total 6 g, got ${concentrateGrams}`);
}

// A dated label saves guessing which week a bottle is in.
const paragraphs: string[] = [
  `Black Opium-inspired blend, ${batchGrams.toFixed(0)} g batch, ${strength}% concentrate. Weigh into a glass bottle on a 0.01 g scale: ${concentrate.map(ledgerLine).join(", ")} (${concentrateGrams.toFixed(1)} g fragrance), then add ${alcoholGrams.toFixed(1)} g perfumer's alcohol (190-proof ethanol).`,
  "Order: patchouli, cedar, vanilla, coffee first; pear, jasmine, orange blossom next; pink pepper last; alcohol over the top. Cap and swirl gently until clear; never heat it.",
  "Label the date, rest dark and cool 2 weeks, swirling daily the first week, then 1 week undisturbed. Filter through an unbleached coffee filter if cloudy, then bottle; coffee-vanilla softens and white flowers lift as it cures.",
  "Safety: flammable, keep from flame and children, never drink. Patch-test one spray inside the elbow, wait 24 hours; avoid broken skin and eyes, stop if it itches or burns.",
];

const text = paragraphs.join("\n");
if (text.length > 1000) {
  throw new Error(`entry is ${text.length} characters, over the 1000 cap`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text + "\n", "utf8");
console.log(`wrote ${text.length} characters`);
