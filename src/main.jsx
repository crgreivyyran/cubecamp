import React, { useState, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Timer as Watch,
  ScanLine,
  ShoppingBag,
  Layers,
  ChevronDown,
  Flame,
  Check,
  UserRound,
} from "lucide-react";
import { Learn, Algorithms } from "./learn";
import { Modal, Notation, useLocal } from "./ui";
import { Timer, Shop } from "./practice";
import Solver from "./solver";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./style.css";
import "./mobile.css";
const nav = {
  Learn: BookOpen,
  Algorithms: Layers,
  Timer: Watch,
  Solver: ScanLine,
  Shop: ShoppingBag,
};
const route = () =>
  Object.keys(nav).find((s) => s.toLowerCase() === location.hash.slice(1));
const day = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return d.toLocaleDateString("sv-SE");
};
function App() {
  const [page, set] = useLocal(
      "page",
      route() || "Learn",
      (saved) =>
        route() || (Object.keys(nav).includes(saved) ? saved : "Learn"),
    ),
    [initialPage, setInitialPage] = useState(true),
    [popup, open] = useState("");
  const [done, save] = useLocal("progress", {}),
    [days, log] = useLocal("days", {}),
    [name, rename] = useLocal("name", "");
  const [nickname, type] = useState(name);
  useEffect(() => {
    // Give the restored page a stable destination for the browser Back button.
    if (!route() && page !== "Learn")
      history.replaceState(null, "", "#" + page.toLowerCase());
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function change() {
      showPage(route() || "Learn");
    }
    window.addEventListener("popstate", change);
    window.addEventListener("hashchange", change);
    return () => {
      history.scrollRestoration = restoration;
      window.removeEventListener("popstate", change);
      window.removeEventListener("hashchange", change);
    };
  }, []);
  useLayoutEffect(() => {
    // Scroll only once the incoming content is in the DOM, before it paints.
    window.scrollTo(0, 0);
  }, [page]);
  function showPage(p) {
    setInitialPage(false);
    open("");
    set(p);
  }
  function go(p) {
    if (page !== p) history.pushState(null, "", "#" + p.toLowerCase());
    showPage(p);
  }
  function navigate(e, p) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    go(p);
  }
  function active() {
    log((d) => ({ ...d, [day()]: true }));
  }
  function mark(ids, on) {
    save((d) => ({ ...d, ...Object.fromEntries(ids.map((k) => [k, on])) }));
    if (on) active();
  }
  const notation = () => open("Move notation");
  const props = { go, done, mark, notation };
  let streak = 0;
  while (days[day(streak + (days[day()] ? 0 : 1))]) streak++;
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content").focus();
        }}
      >
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <a
            className="logo"
            href="#learn"
            onClick={(e) => navigate(e, "Learn")}
          >
            <img src="/logo.svg" alt="" />
            CubeCamp
          </a>
          <nav>
            {Object.entries(nav).map(([p, Icon]) => (
              <a
                key={p}
                href={"#" + p.toLowerCase()}
                onClick={(e) => navigate(e, p)}
                className={p === page ? "selected" : ""}
                aria-current={p === page ? "page" : undefined}
              >
                <Icon />
                {p}
              </a>
            ))}
          </nav>
          <div className="user">
            <button
              className="streak"
              aria-label={streak + " day streak"}
              onClick={() => open("Practice streak")}
            >
              <Flame size={22} fill="#ff922c" stroke="#ff7614" />
              {streak}
              <span>day streak</span>
            </button>
            <div className="divide" />
            <button
              aria-label="My profile"
              onClick={() => {
                type(name);
                open("My profile");
              }}
            >
              <span className="avatar">
                {name ? (
                  name.slice(0, 1).toUpperCase()
                ) : (
                  <UserRound size={22} strokeWidth={2.2} />
                )}
              </span>
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </header>
      <main
        className="wrap"
        id="content"
        tabIndex="-1"
        data-initial={initialPage}
      >
        {page === "Learn" ? (
          <Learn {...props} />
        ) : page === "Algorithms" ? (
          <Algorithms {...props} />
        ) : page === "Timer" ? (
          <Timer active={active} />
        ) : page === "Shop" ? (
          <Shop />
        ) : (
          <Solver notation={notation} />
        )}
      </main>
      <footer className="wrap">
        © {new Date().getFullYear()} Peter Villena
      </footer>
      {popup && (
        <Modal title={popup} close={() => open("")}>
          {popup === "Move notation" ? (
            <Notation />
          ) : popup === "My profile" ? (
            <div className="form">
              <label>
                Display name
                <input
                  className="text"
                  value={nickname}
                  onChange={(e) => type(e.target.value)}
                  placeholder="Your name"
                  maxLength={40}
                />
              </label>
              <p>
                Preferences, progress, practice days and solve times are saved
                in this browser on this device.
              </p>
              <button
                className="primary"
                onClick={() => {
                  rename(nickname.trim());
                  open("");
                }}
              >
                Save profile
              </button>
            </div>
          ) : (
            <>
              <p>
                Complete a lesson, learn an algorithm or record a solve to build
                your streak.
              </p>
              <div className="week">
                {Array.from({ length: 7 }, (_, i) => (
                  <div key={i}>
                    {day(6 - i).slice(5)}
                    <span className={days[day(6 - i)] ? "today" : ""}>
                      {days[day(6 - i)] ? <Check /> : "–"}
                    </span>
                  </div>
                ))}
              </div>
              <p>
                {streak} consecutive {streak === 1 ? "day" : "days"} ·{" "}
                {Object.keys(days).length} total practice days
              </p>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
