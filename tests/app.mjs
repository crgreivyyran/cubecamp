import { checkPreferences } from "./preferences.mjs";
import { checkDropdowns } from "./check-dropdowns.mjs";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { preview } from "vite";
import { apply, colors } from "../src/cube.js";
import { checkMobileNavigation } from "./navigation.mjs";
import { checkCubeAnimation } from "./animation.mjs";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 200));
  });
  await p.goto(process.env.URL || server.resolvedUrls.local[0]);
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const link = (name) => p.getByRole("link", { name, exact: true });
  const close = () => btn("Close").last().click();
  const shot = async (name) =>
    p.screenshot({
      path: ".taste-skill/" + name + ".png",
      animations: "disabled",
    });
  await btn("Start learning").click();
  for (const index of [0, 0, 6, 3, 0])
    await p.locator(".answer").nth(index).click();
  await btn("Practice notation").click();
  await btn("Next move").click();
  await p.waitForTimeout(400);
  assert.equal(await btn("Pause").count(), 1);
  await btn("Pause").click();
  await btn("Begin lesson").click();
  await p.getByLabel("Step complete").check();
  await btn("Next step").click();
  await close();
  await p.reload();
  await p.getByText("13%", { exact: true }).waitFor();
  await btn("Retake assessment").click();
  for (const index of [2, 2, 0, 1, 1])
    await p.locator(".answer").nth(index).click();
  assert.equal(await p.locator("dialog h3").innerText(), "CFOP");
  await btn("Begin lesson").click();
  assert.equal(await p.locator("dialog h2").innerText(), "F2L");
  await close();
  await p.reload();
  await btn("Continue learning").click();
  assert.equal(await p.locator("dialog h2").innerText(), "F2L");
  await close();
  await btn("Change method").click();
  await p.getByText("CFOP (Fridrich)").click();
  await btn("Custom order").click();
  await btn("Move F2L up").click();
  await btn("Use this order").click();
  assert.equal(await p.locator(".openLesson b").first().textContent(), "F2L");
  await p.getByText("Full OLL", { exact: true }).click();
  assert.equal(await p.locator(".case").count(), 57);
  await p.getByLabel("OLL 1", { exact: true }).check();
  await p.locator(".case .fill").first().click();
  await btn("Next move").click();
  await close();
  await close();
  await link("Algorithms").click();
  await p.getByText("1 of 57 learned", { exact: false }).waitFor();
  await btn("PLL").click();
  assert.equal(await p.locator(".case").count(), 21);
  console.log("Lessons, persistence, custom order, algorithms OK");
  await link("Timer").click();
  await p.getByLabel("Cube size").selectOption("7");
  await btn("View scramble in 3D").click();
  await p
    .getByRole("group", { name: /7 by 7 3D cube/ })
    .locator("canvas")
    .waitFor();
  await btn("Next move").click();
  await p.getByText("Move 2 of 100", { exact: true }).waitFor();
  await close();
  await p.getByLabel("Cube size").selectOption("3");
  await p.locator(".clock").click();
  await p.waitForTimeout(150);
  await p.keyboard.press("Space");
  await btn("Delete solve").click();
  await btn("Cancel").click();
  console.log("Timer OK");
  await link("Solver").click();
  await btn("Try a scramble").click();
  for (const m of ["Regular", "20 moves"]) {
    await btn(m).click();
    await btn("Solve cube").click();
    await p.locator(".player,.error").waitFor({ timeout: 12000 });
    assert.equal(await p.locator(".error").count(), 0);
    let n = await p.locator(".player .moves button").count();
    console.log(m, n);
    assert(n > 0 && n <= (m === "Regular" ? 21 : 20));
  }
  await btn("Scan cube").click();
  await btn("Capture face").waitFor({ timeout: 15000 });
  for (let i = 0; i < 6; i++) {
    await btn("Capture face").click();
    await btn(i === 5 ? "Review cube" : "Next face").click();
  }
  console.log("Camera OpenCV OK");
  await btn("Solve cube").click();
  await p.locator(".error").waitFor();
  await btn("Reset").click();
  // Synthetic sticker frames exercise the crop, RGB classification, face order and solver together.
  const sample = apply("F R B U L2 D' F2 U R' D2");
  await p.evaluate(
    ({ sample, colors }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      window.paintFace = (index) => {
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#161616";
        ctx.fillRect(0, 0, 640, 480);
        for (let i = 0; i < 9; i++) {
          ctx.fillStyle = colors[sample[index * 9 + i]];
          ctx.fillRect(
            125 + (i % 3) * 134,
            46 + Math.floor(i / 3) * 134,
            121,
            121,
          );
        }
      };
      window.paintFace(0);
      navigator.mediaDevices.getUserMedia = async () =>
        canvas.captureStream(24);
    },
    { sample, colors },
  );
  await btn("Scan cube").click();
  for (let i = 0; i < 6; i++) {
    await p.evaluate((i) => window.paintFace(i), i);
    await p.waitForTimeout(200);
    await btn("Capture face").click();
    await btn(i === 5 ? "Review cube" : "Next face").click();
  }
  await btn("Solve cube").click();
  await p.locator(".player").waitFor();
  assert((await p.locator(".player .moves button").count()) > 0);
  console.log("Simulated color scan to solution OK");
  await btn("Reset").click();
  await link("Shop").click();
  await btn("Refresh prices").click();
  await p
    .locator("[role=status]")
    .filter({ hasText: /listings|unavailable/ })
    .waitFor({ timeout: 20000 });
  console.log(await p.getByRole("status").textContent());
  console.log(
    "Product photos",
    await p
      .locator(".products img")
      .evaluateAll((ims) =>
        ims.map((i) => [i.naturalWidth, i.currentSrc.slice(0, 40)]),
      ),
  );
  await link("Learn").click();
  await p.getByLabel("Cube size").selectOption("7");
  await p.getByText("Reduction", { exact: true }).waitFor();
  await p.getByLabel("Cube size").selectOption("3");
  await btn("Change method").click();
  await p.getByText("Beginner Method", { exact: true }).click();
  for (const width of [1024, 820, 768, 390, 320]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const page of ["Learn", "Algorithms", "Timer", "Solver", "Shop"]) {
      await link(page).click();
      await p
        .locator("h1")
        .filter({
          hasText: {
            Learn: "Learning hub",
            Timer: "Practice timer",
            Algorithms: "Algorithms",
            Solver: "solver",
            Shop: "shop",
          }[page],
        })
        .waitFor();
      const w = await p.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(w <= width, "overflow " + width + " " + page + " " + w);
      if (page === "Learn" || width === 390) await shot(page + width);
    }
  }
  assert.equal(errors.length, 0);
  await checkPreferences(
    browser,
    process.env.URL || server.resolvedUrls.local[0],
  );
  await checkDropdowns(
    browser,
    process.env.URL || server.resolvedUrls.local[0],
  );
  await checkCubeAnimation(
    browser,
    process.env.URL || server.resolvedUrls.local[0],
  );
  await checkMobileNavigation(
    browser,
    process.env.URL || server.resolvedUrls.local[0],
  );
} finally {
  await browser.close();
  await server.close();
}
