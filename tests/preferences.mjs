import assert from "node:assert/strict";

export async function checkPreferences(browser, url) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  context.setDefaultTimeout(4500);
  try {
    let page = await context.newPage();
    const button = (name) => page.getByRole("button", { name, exact: true });
    const go = (name) => page.getByRole("link", { name, exact: true }).click();
    const select = (name) => page.getByLabel(name, { exact: true });
    await page.goto(url);
    await select("Cube size").selectOption("4");
    await select("Solve type").selectOption("Blindfolded");
    await button("Grid view").click();
    await button("Pause cube animation").click();
    await go("Algorithms");
    await button("PLL").click();
    await select("Status").selectOption("To learn");
    await button("Move notation").click();
    await button("F").click();
    await select("Playback speed").selectOption("0.75");
    await button("Close").click();
    await go("Solver");
    await button("20 moves").click();
    await go("Shop");
    await select("Puzzle").selectOption("All sizes");
    await select("Sort").selectOption("Highest price");
    await go("Timer");
    await select("Cube size").selectOption("3");
    await select("Solve type").selectOption("One-handed");
    await page.waitForFunction(() =>
      localStorage.getItem("cubecamp:session")?.includes("One-handed"),
    );
    await page.close();
    page = await context.newPage();
    await page.goto(url);
    await page.getByRole("heading", { name: "Practice timer" }).waitFor();
    assert.equal(await select("Solve type").inputValue(), "One-handed");
    await page.goto(url.split("#")[0] + "#learn");
    assert.equal(await select("Cube size").inputValue(), "4");
    assert.equal(await select("Solve type").inputValue(), "Blindfolded");
    await button("Resume cube animation").waitFor();
    await page.locator(".steps.grid").waitFor();
    await go("Algorithms");
    assert.equal(await page.locator(".tabs .active").innerText(), "PLL");
    assert.equal(await select("Status").inputValue(), "To learn");
    await button("Move notation").click();
    assert.equal(await select("Playback speed").inputValue(), "0.75");
    assert.equal(
      await page.locator("dialog .moves .current").first().innerText(),
      "F",
    );
    await button("Close").click();
    await go("Solver");
    assert.match(await button("20 moves").getAttribute("class"), /active/);
    await go("Shop");
    assert.equal(await select("Puzzle").inputValue(), "All sizes");
    assert.equal(await select("Sort").inputValue(), "Highest price");
    console.log("Preferences restored after closing and reopening the site");
  } finally {
    await context.close();
  }
}
