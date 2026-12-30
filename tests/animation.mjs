import assert from "node:assert/strict";
import { createHash } from "node:crypto";

export async function checkCubeAnimation(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(5000);
  const start = new Date(2031, 0, 1);
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(+start + 1000));
  await page.goto(url);
  const cube = page.locator(".cube-motion canvas");
  await cube.waitFor();
  const snapshot = async () =>
    createHash("sha256")
      .update(await cube.evaluate((c) => c.toDataURL()))
      .digest("hex");
  const initial = await snapshot();
  await page.clock.runFor(1250);
  assert.notEqual(await snapshot(), initial);
  await page.clock.runFor(1800);
  const rest = await snapshot();
  assert.notEqual(rest, initial);
  await page.clock.runFor(2850);
  assert.equal(await snapshot(), rest);
  await page.clock.runFor(500);
  assert.notEqual(await snapshot(), rest);
  await page.clock.runFor(2700);
  const nextRest = await snapshot();
  assert.notEqual(nextRest, rest);
  await page.clock.runFor(2700);
  assert.equal(await snapshot(), nextRest);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.runFor(800);
  await page.getByRole("button", { name: "Pause cube animation" }).click();
  const paused = await snapshot();
  await page.clock.runFor(850);
  assert.equal(await snapshot(), paused);
  await page.getByRole("button", { name: "Resume cube animation" }).click();
  await page.clock.runFor(500);
  assert.notEqual(await snapshot(), paused);
  for (const n of [2, 4, 5, 6, 7]) {
    await page.getByLabel("Cube size").selectOption(String(n));
    const before = await snapshot();
    await page.clock.runFor(250);
    assert.notEqual(await snapshot(), before);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".art img").waitFor();
  assert.equal(await cube.isVisible(), false);
  await checkTurnAlignment(page);
  await page.close();
  console.log(
    "Cube rotation, recurring three-second rests, pause, sizes and reduced motion OK",
  );
}

async function checkTurnAlignment(page) {
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Move notation");
  const canvas = page.locator(".orbit canvas");
  const capture = (key) =>
    canvas.evaluate((c, name) => {
      c[name] = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    }, key);
  const difference = (key) =>
    canvas.evaluate((c, name) => {
      const current = c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height).data;
      let sum = 0;
      for (let i = 0; i < current.length; i++)
        sum += Math.abs(current[i] - c[name][i]);
      return sum / current.length;
    }, key);
  for (const token of ["R", "F", "U", "M", "r", "x"]) {
    await click(token);
    await capture("initial");
    await click("Next move");
    await page.clock.runFor(416);
    const mid = await difference("initial");
    // Sample just before the 833 ms turn ends, before the player holds
    // the next grid. A shifted pivot would jump when that grid takes over.
    await page.clock.runFor(410);
    await capture("beforeLanding");
    await page.clock.runFor(330);
    const landing = await difference("beforeLanding");
    const end = await difference("initial");
    await click("Previous move");
    await page.clock.runFor(1150);
    const reverse = await difference("initial");
    // Compare mean channel differences. Canvas readback can change the
    // antialiasing backend in Chrome, so byte-for-byte equality is brittle.
    assert.ok(mid > 6 && end > 4, token + " turns visibly");
    assert.ok(landing < mid * 0.2, token + " landing difference " + landing);
    assert.ok(reverse < 1, token + " reverse difference " + reverse);
    assert.ok(
      await page.getByRole("button", { name: "Previous move" }).isDisabled(),
    );
  }
  console.log(
    "Tutorial face, slice, wide and whole-cube turns land and reverse cleanly",
  );
}
