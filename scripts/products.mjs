import fs from "node:fs";
const products = [];
const shops = [
  "https://speedcubeshop.com/products/",
  "https://www.thecubicle.com/products/",
];
const lookup = async (id, s) => {
  const url = shops[s] + id;
  try {
    const res = await fetch(url + ".js?currency=USD", {
      signal: AbortSignal.timeout(10000),
    });
    const p = await res.json();
    const v = p.variants.find((v) => v.available) ?? p.variants[0];
    console.log(id, p.title, v.price, v.available);
    return {
      url,
      price: v.price / 100,
      stock: v.available,
      title: p.title,
      image: "https:" + p.featured_image.replace(/^https:/, ""),
    };
  } catch {
    console.log("unavailable", id);
  }
};
for (let n = 2; n <= 7; n++) {
  const size = n + "x" + n;
  const range =
    n === 3
      ? [
          ["moyu-rs3-m-2020-3x3-magnetic", "moyu-rs3-m-2020"],
          ["gan-356-3x3-lite-magnetic"],
          ["moyu-rs3-m-3x3-v5-magnetic-maglev-ball-core-uv-coated-robot-box"],
          ["gan-356-i-carry-e-3x3-magnetic-bluetooth-smart-cube"],
        ]
      : [
          ["yj-mgc-" + size + "-magnetic", "yj-mgc-" + size],
          ["moyu-meilong-" + size + (n >= 6 ? "-v2" : "") + "-magnetic"],
          ...(n === 7
            ? []
            : [["qiyi-warrior-" + size + (n <= 5 ? "-magnetic" : "")]]),
        ];
  for (const pair of range) {
    const offers = (await Promise.all(pair.map(lookup))).filter(Boolean);
    if (!offers.length) continue;
    const { title, image } = offers[0];
    products.push({
      size,
      brand: title.split(" ")[0],
      title,
      image,
      offers: offers.map(({ url, price, stock }) => ({ url, price, stock })),
    });
  }
}
if (products.length >= 12)
  fs.writeFileSync(
    "src/products.json",
    JSON.stringify(
      { updated: new Date().toISOString().slice(0, 10), products },
      null,
      2,
    ),
  );
