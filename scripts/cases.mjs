import { oll } from "@moishy/algsets/oll";
import { pll } from "@moishy/algsets/pll";
import { eoll } from "@moishy/algsets/eoll";
import { f2lFr } from "@moishy/algsets/f2l";
import fs from "node:fs";
const sets = {};
for (const [key, set] of Object.entries({
  OLL: oll,
  PLL: pll,
  F2L: f2lFr,
  EOLL: eoll,
})) {
  sets[key] = set.cases.map((c) => ({
    name: c.name
      .replace("U Permutation", "Y Permutation")
      .replace(" Permutation", " perm"),
    alg: c.algs[0].moves
      .map((m) => m.family + ["", "", "2", "'"][m.amount])
      .join(" "),
    group: c.subset?.replaceAll("-", " ") || "Edges",
  }));
}
fs.writeFileSync("src/cases.json", JSON.stringify(sets, null, 2));
