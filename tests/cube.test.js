import test from "node:test";
import assert from "node:assert/strict";
import { cubeTiles, rotate } from "../src/cubeRenderer.js";
import min2phase from "min2phase.js";
import {
  move,
  turnGeometry,
  solvedCube,
  solved,
  apply,
  inverse,
  scramble,
  tokens,
} from "../src/cube.js";
import { cases, course, methods, sizes, eventList } from "../src/courses.js";

test("Every 3×3 turn agrees with the solver and reverses correctly", () => {
  for (const f of "URFDLB")
    for (const suffix of ["", "2", "'"]) {
      const alg = f + suffix;
      assert.equal(apply(alg), min2phase.fromScramble(alg));
      assert.equal(apply(alg + " " + inverse(alg)), solved);
    }
});
test("Regular and 20-move solutions replay to a solved cube", () => {
  for (const limit of [20, 21])
    for (let i = 0; i < 15; i++) {
      const state = apply(scramble(3));
      const moves = new min2phase.Search().solution(state, limit, 1e9, 0, 0);
      assert.ok(tokens(moves).length <= limit);
      assert.equal(apply(moves, state), solved);
    }
});
test("Impossible positions are rejected", () => {
  const flipped = solved.split("");
  [flipped[7], flipped[19]] = [flipped[19], flipped[7]];
  assert.match(new min2phase.Search().solution(flipped.join("")), /^Error/);
});
test("All algorithm names are unique, and last layer cases preserve F2L", () => {
  for (const [key, n] of Object.entries({
    OLL: 57,
    PLL: 21,
    F2L: 41,
    EOLL: 3,
  })) {
    assert.equal(cases[key].length, n);
    assert.equal(new Set(cases[key].map((c) => c.name)).size, n);
    for (const c of cases[key]) {
      const state = apply(inverse(c.alg));
      assert.equal(apply(c.alg, state), solved);
      if (key === "F2L") continue;
      for (const f of [1, 2, 3, 4, 5]) {
        const start = f * 9 + (f === 3 ? 0 : 3);
        assert.ok(
          [...state.slice(start, f * 9 + 9)].every(
            (k) => k === state[f * 9 + 4],
          ),
          c.name,
        );
      }
      if (key === "PLL") assert.equal(state.slice(0, 9), "U".repeat(9));
    }
  }
});
test("Each advertised course contains lessons and CFOP follows the recommended path", () => {
  for (const n of sizes)
    for (const event of eventList(n))
      for (const m of methods(n, event)) {
        const rows = course(n, event, m);
        assert.ok(
          rows.length &&
            rows.every(
              (r) =>
                r.title && r.description && r.text && Array.isArray(r.items),
            ),
          [n, event, m].join(" "),
        );
      }
  assert.deepEqual(
    course(3, "Standard", "CFOP").map((r) => r.title),
    ["Cross", "F2L", "2-look OLL", "2-look PLL", "Full OLL", "Full PLL"],
  );
  assert.equal(course(3, "Standard", "Beginner Method").length, 8);
});

test("Scrambles and wide turns reverse on every cube size", () => {
  for (const n of sizes) {
    const alg = scramble(n);
    const start = solvedCube(n);
    const state = apply(alg, start);
    assert.equal(state.length, start.length);
    assert.equal(apply(inverse(alg), state), start);
  }
  const state = apply("3Rw", solvedCube(7));
  assert.equal(state.slice(0, 49), "UUUUFFF".repeat(7));
  assert.equal(apply("Rw"), apply("r"));
});
test("Rotated sticker centers match the committed sticker grid", () => {
  for (const n of sizes) {
    const state = apply("R U F' D B2 L", solvedCube(n));
    const moves = ["R", "U", "F", "L", "D", "B", "x", "y", "z"];
    if (n === 3) moves.push("M", "E", "S", "r", "f");
    if (n >= 4) moves.push("Uw", "Lw", "Bw");
    if (n >= 6) moves.push("3Rw", "3Dw", "3Fw");
    for (const m of moves)
      for (const suffix of ["", "'", "2"]) {
        const token = m + suffix;
        const { axis, low, high, quarters } = turnGeometry(token, n);
        const expected = new Map(
          cubeTiles(n, move(state, token)).map(({ point, color }) => [
            point.join(),
            color,
          ]),
        );
        for (const { point, color } of cubeTiles(n, state)) {
          let landing = point;
          if (point[axis] >= low && point[axis] <= high) {
            for (let k = 0; k < Math.abs(quarters); k++)
              landing = rotate(landing, axis, 0, Math.sign(quarters));
          }
          assert.equal(
            expected.get(landing.join()),
            color,
            n + " " + token + " at " + point,
          );
          expected.delete(landing.join());
        }
        assert.equal(expected.size, 0);
      }
  }
});
