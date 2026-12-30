import assert from "node:assert/strict";

export async function checkMobileNavigation(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  page.setDefaultTimeout(5000);
  const documents = [];
  page.on("request", (request) => {
    if (request.resourceType() === "document") documents.push(request.url());
  });
  await page.clock.install({ time: new Date(2031, 5, 1) });
  await page.goto(url);
  await page.locator("h1").waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.emptyFrames = 0;
    function checkFrame() {
      const heading = document.querySelector("main h1");
      if (!heading || !heading.getBoundingClientRect().height)
        window.emptyFrames++;
      requestAnimationFrame(checkFrame);
    }
    requestAnimationFrame(checkFrame);
  });

  for (const link of [
    "Timer",
    "Algorithms",
    "Shop",
    "Solver",
    "Learn",
    "Timer",
  ]) {
    await page.getByRole("link", { name: link, exact: true }).tap();
    await page
      .locator('nav [aria-current="page"]')
      .filter({ hasText: link })
      .waitFor();
    assert.equal(
      await page.locator("footer").textContent(),
      "© 2031 Peter Villena",
    );
  }
  await page.goBack();
  await page.getByRole("heading", { name: "Learning hub" }).waitFor();
  await page.goForward();
  await page.getByRole("heading", { name: "Practice timer" }).waitFor();
  assert.equal(documents.length, 1);
  assert.equal(await page.evaluate(() => window.emptyFrames), 0);

  const clock = page.locator(".clock");
  const digits = clock.locator("strong span");
  const positions = () =>
    digits.evaluateAll((cells) =>
      cells.map((cell) => {
        const { x, width } = cell.getBoundingClientRect();
        return [x, width];
      }),
    );
  const initial = await positions();
  assert.equal(initial.length, 8);
  await clock.tap();
  await page.locator(".clock.running").waitFor();
  for (const jump of [1100, 7700, 2000, 50000]) {
    await page.clock.fastForward(jump);
    await page.clock.runFor(35);
    assert.deepEqual(await positions(), initial);
  }
  assert.match(await clock.locator("strong").textContent(), /^01:0\d\.\d\d$/);
  await clock.tap();
  await page.getByRole("button", { name: "Delete solve" }).waitFor();
  assert.deepEqual(await positions(), initial);
  await page.close();
  console.log("Mobile client navigation, year, and timer digit alignment OK");
}
