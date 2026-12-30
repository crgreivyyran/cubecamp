import assert from "node:assert/strict";

export async function checkDropdowns(browser, url) {
  for (const width of [1440, 390, 320]) {
    const touch = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      hasTouch: touch,
      isMobile: touch,
    });
    try {
      await page.goto(url);
      await page.locator(".title .select").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      for (const label of ["Cube size", "Solve type"]) {
        const control = page.getByLabel(label, { exact: true });
        // Measure the visible wrapper so the test catches a smaller native hit area.
        const box = await control.locator("..").boundingBox();
        for (const offset of [
          box.width - 22,
          18,
          box.width / 2,
          4,
          box.width - 4,
        ]) {
          const x = box.x + offset,
            y = box.y + box.height / 2;
          const open = page.locator(".title select:open");
          assert.equal(await open.count(), 0);
          if (touch) await page.touchscreen.tap(x, y);
          else await page.mouse.click(x, y);
          await open.waitFor({ state: "attached", timeout: 1500 });
          assert.ok(
            await control.evaluate((el) => el.matches(":open")),
            label + " at " + width,
          );
          await page.keyboard.press("Escape");
          await open.waitFor({ state: "detached", timeout: 1500 });
        }
      }
      const size = page.getByLabel("Cube size", { exact: true });
      const event = page.getByLabel("Solve type", { exact: true });
      await page.evaluate(() => {
        for (const key of ["puzzle", "session"])
          localStorage.setItem(
            "cubecamp:" + key,
            JSON.stringify([7, "One-handed"]),
          );
      });
      await page.reload();
      for (const route of ["Learn", "Timer"]) {
        if (route === "Timer")
          await page.getByRole("link", { name: route, exact: true }).click();
        assert.equal(await size.inputValue(), "7");
        assert.equal(await event.inputValue(), "Standard");
        for (const n of [3, 4, 5, 6, 7, 2]) {
          await size.selectOption(String(n));
          const expected =
            n === 3
              ? [
                  "Standard",
                  "One-handed",
                  "Blindfolded",
                  "Fewest moves",
                  "Multi-blind",
                ]
              : n === 4 || n === 5
                ? ["Standard", "Blindfolded"]
                : ["Standard"];
          assert.deepEqual(
            await event.locator("option").allTextContents(),
            expected,
          );
          assert.equal(
            await event.inputValue(),
            n === 5 ? "Blindfolded" : "Standard",
          );
          if (n === 3) await event.selectOption("One-handed");
          if (n === 4) await event.selectOption("Blindfolded");
        }
      }
    } finally {
      await page.close();
    }
  }
  console.log("Dropdowns opened on all 30 single clicks and taps");
}
