import React, { useState, useEffect, useRef } from "react";
import { Trash2, ArrowUpRight, RefreshCw, Info } from "lucide-react";
import {
  Select,
  Filters,
  useLocal,
  useChoice,
  usePuzzle,
  Modal,
  Player,
} from "./ui";
import { scramble, solvedCube } from "./cube";
import { sizes } from "./courses";
import data from "./products.json";
function format(ms) {
  if (ms == null) return "—";
  const min = Math.floor(ms / 60000);
  return (
    (min ? min + ":" : "") +
    (Math.floor((ms % 60000) / 10) / 100).toFixed(2).padStart(min ? 5 : 4, "0")
  );
}

// Keep the high-frequency updates local to the readout, away from solve history.
function TimeReadout({ startedAt, elapsed }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (startedAt === null) return;
    let frame;
    function tick(timestamp) {
      setNow(timestamp);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [startedAt]);

  const ms = startedAt === null ? elapsed : Math.max(0, now - startedAt);
  const minutes = String(Math.floor(ms / 60000)).padStart(2, "0");
  const time = minutes + ":" + format(ms % 60000).padStart(5, "0");
  return (
    <strong aria-label={time}>
      {Array.from(time, (char, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={char === ":" || char === "." ? "separator" : "digit"}
        >
          {char}
        </span>
      ))}
    </strong>
  );
}
function average(rows, n) {
  if (rows.length < n) return null;
  return (
    rows
      .slice(0, n)
      .map((r) => r.time)
      .sort((a, b) => a - b)
      .slice(1, -1)
      .reduce((a, b) => a + b, 0) /
    (n - 2)
  );
}
export function Timer({ active }) {
  const [[n, event], save] = usePuzzle("session"),
    [history, store] = useLocal("times", []);
  const [mix, shuffle] = useState(() => scramble(n)),
    [elapsed, update] = useState(0),
    [startedAt, setStartedAt] = useState(null),
    [remove, ask] = useState(null);
  const [preview, showPreview] = useState(false);
  const running = startedAt !== null;
  const button = useRef();
  const rows = history.filter((r) => r.n === n && r.event === event);
  function toggle() {
    if (!running) {
      setStartedAt(performance.now());
    } else {
      const time = performance.now() - startedAt;
      setStartedAt(null);
      update(time);
      store((prev) => [{ time, n, event, mix, date: Date.now() }, ...prev]);
      active();
      shuffle(scramble(n));
    }
  }
  useEffect(() => {
    function press(e) {
      if (
        e.code !== "Space" ||
        remove ||
        preview ||
        ["SELECT", "INPUT", "TEXTAREA"].includes(e.target.tagName)
      )
        return;
      if (e.target.closest("button") && e.target !== button.current && !running)
        return;
      e.preventDefault();
      if (!e.repeat) toggle();
    }
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  });
  return (
    <>
      <div className="row title">
        <h1>Practice timer</h1>
        <Filters
          disabled={running}
          {...{ n, event }}
          change={(n, event) => {
            save([n, event]);
            shuffle(scramble(n));
            update(0);
          }}
        />
      </div>
      <div className="panel timer">
        <div className="row">
          <b>Scramble</b>
          <button
            disabled={running}
            onClick={() => {
              shuffle(scramble(n));
              button.current.focus();
            }}
          >
            <RefreshCw />
            New scramble
          </button>
        </div>
        <p>{mix}</p>
        <button
          className="btn"
          disabled={running}
          onClick={() => showPreview(true)}
        >
          View scramble in 3D
        </button>
        <button
          ref={button}
          className={"clock " + (running ? "running" : "")}
          onClick={toggle}
        >
          <TimeReadout startedAt={startedAt} elapsed={elapsed} />
          <span>
            {running
              ? "Tap or press space to stop"
              : "Tap or press space to start"}
          </span>
        </button>
        <div className="stats">
          {[
            ["Solves", rows.length],
            [
              "Best",
              format(rows.length ? Math.min(...rows.map((r) => r.time)) : null),
            ],
            ["Average of 5", format(average(rows, 5))],
            ["Average of 12", format(average(rows, 12))],
          ].map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h2>Solve history</h2>
        {!rows.length ? (
          <p>Finish a timed solve to save your first result.</p>
        ) : (
          rows.map((r) => (
            <div className="order" key={r.date}>
              <strong>{format(r.time)}</strong>
              <span>
                <small>{new Date(r.date).toLocaleString()}</small>
                <small>{r.mix}</small>
              </span>
              <button
                className="icon"
                aria-label="Delete solve"
                disabled={running}
                onClick={() => ask(r.date)}
              >
                <Trash2 />
              </button>
            </div>
          ))
        )}
      </div>
      {preview && (
        <Modal title="Scramble in 3D" close={() => showPreview(false)}>
          <p>Start solved with white on top and green facing you.</p>
          <Player alg={mix} n={n} initial={solvedCube(n)} />
        </Modal>
      )}
      {remove && (
        <Modal title="Delete this solve?" close={() => ask(null)}>
          <p>This will also update your averages.</p>
          <div className="row">
            <button className="btn" onClick={() => ask(null)}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={() => {
                store(history.filter((r) => r.date !== remove));
                ask(null);
              }}
            >
              Delete solve
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
const shopSizes = ["All sizes", ...sizes.map((n) => n + "x" + n)];
const brands = ["All brands", ...new Set(data.products.map((p) => p.brand))];
const sorts = ["Lowest price", "Highest price"];
export function Shop() {
  const [size, pick] = useChoice("shopSize", shopSizes, "3x3"),
    [brand, filter] = useChoice("shopBrand", brands),
    [sort, order] = useChoice("shopSort", sorts),
    [info, open] = useState(false);
  const [refreshing, spin] = useState(false),
    [message, notice] = useState(""),
    [offers, update] = useState({});
  async function refresh() {
    spin(true);
    notice("");
    const batch = products.flatMap((p) => p.offers);
    let failed = 0;
    const fresh = {};
    for (let i = 0; i < batch.length; i += 4) {
      await Promise.all(
        batch.slice(i, i + 4).map(async (o) => {
          try {
            const response = await fetch(o.url + ".js?currency=USD", {
              cache: "no-store",
              signal: AbortSignal.timeout(6500),
            });
            if (!response.ok) throw Error();
            const product = await response.json();
            const v =
              product.variants.find((v) => v.available) || product.variants[0];
            if (
              !Number.isFinite(v.price) ||
              v.price < 1 ||
              v.price > o.price * 400 ||
              typeof v.available !== "boolean"
            )
              throw Error();
            fresh[o.url] = {
              ...o,
              price: v.price / 100,
              stock: v.available,
              checked: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            };
          } catch {
            failed++;
          }
        }),
      );
    }
    update((prev) => ({ ...prev, ...fresh }));
    spin(false);
    notice(
      failed === batch.length
        ? "Stores unavailable. Showing saved listings."
        : failed
          ? "Updated " +
            (batch.length - failed) +
            " listings. Other prices are from the last check."
          : "Updated " + batch.length + " listings from the stores.",
    );
  }
  const price = (p) => Math.min(...p.offers.map((o) => o.price));
  const products = data.products
    .map((p) => ({ ...p, offers: p.offers.map((o) => offers[o.url] || o) }))
    .filter(
      (p) =>
        (size === "All sizes" || p.size === size) &&
        (brand === "All brands" || brand === p.brand),
    )
    .sort((a, b) => (price(a) - price(b)) * (sort === "Lowest price" ? 1 : -1));
  return (
    <>
      <div className="row title">
        <h1>Cube shop</h1>
        <button className="btn" onClick={() => open(true)}>
          <Info />
          Buying guide
        </button>
      </div>
      <div className="filters shopFilters">
        <Select
          label="Puzzle"
          value={size}
          options={shopSizes}
          onChange={pick}
        />
        <Select
          label="Brand"
          value={brand}
          options={brands}
          onChange={filter}
        />
        <Select label="Sort" value={sort} options={sorts} onChange={order} />
        {products.length > 0 && (
          <button disabled={refreshing} className="btn" onClick={refresh}>
            <RefreshCw />
            {refreshing ? "Checking…" : "Refresh prices"}
          </button>
        )}
      </div>
      <p>
        USD prices and availability saved {data.updated}. Check shipping and
        taxes at the store.
      </p>
      <div role="status">{message}</div>
      <div className="products">
        {products.map((p) => (
          <article className="panel" key={p.title}>
            <img
              loading="lazy"
              src={p.image}
              alt={p.title}
              onError={(e) => {
                e.currentTarget.src = "/cube" + p.size[0] + ".webp";
              }}
            />
            <h3>{p.title}</h3>
            {p.offers.map((o) => (
              <a href={o.url} key={o.url} target="_blank" rel="noreferrer">
                <span>
                  {o.url.includes("thecubicle")
                    ? "TheCubicle"
                    : "SpeedCubeShop"}
                  <small>
                    {o.stock ? "In stock" : "Sold out"}
                    {o.checked && " · " + o.checked}
                  </small>
                </span>
                <b>${o.price.toFixed(2)}</b>
                <ArrowUpRight />
              </a>
            ))}
          </article>
        ))}
      </div>
      {!products.length && (
        <p>No listings for that combination. Try all sizes or all brands.</p>
      )}
      {info && (
        <Modal title="Choosing a cube" close={() => open(false)}>
          <h3>Your first cube</h3>
          <p>
            Start with a magnetic 3×3 such as the MoYu RS3 M 2020. Magnets help
            the layers click into alignment. A 2×2 has only corners and is good
            for practicing those pieces on their own.
          </p>
          <h3>Upgrades</h3>
          <p>
            MagLev replaces springs with repelling magnets. Ball-core models
            also use magnets between the core and pieces. UV coatings give a
            glossy grip. Bluetooth cubes can record turns in compatible apps.
          </p>
          <h3>Moving up</h3>
          <p>
            Try 4×4 for your first centers and edge pairs. The fixed centers of
            a 5×5 help with color order. For 6×6 and 7×7, check the dimensions
            and weight before buying.
          </p>
        </Modal>
      )}
    </>
  );
}
