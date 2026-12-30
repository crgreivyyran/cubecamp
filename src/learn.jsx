import React, {
  useState,
  useDeferredValue,
  useLayoutEffect,
  useRef,
} from "react";
import {
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeftRight,
  Check,
  ChevronRight,
  BookOpen,
  ExternalLink,
  Layers,
  Clock3,
  ChartNoAxesColumn,
  Lightbulb,
  Play,
  Timer,
  ScanLine,
  Settings2,
  Plus,
  LibraryBig,
  Grid2X2,
  List,
} from "lucide-react";
import { Assessment } from "./Assessment";
import {
  Notation,
  useLocal,
  useChoice,
  usePuzzle,
  Modal,
  Tick,
  Filters,
  Player,
  Cube,
  Select,
} from "./ui";
import { cases, course, methods, directory, wiki, guided } from "./courses";
import { apply, inverse } from "./cube";
import { animateCube } from "./heroCube";

const unique = (arr) => [...new Set(arr)];
function CaseList({ items, done, mark, speed }) {
  const [active, open] = useState();
  // Show the first screen immediately. Draw offscreen diagrams at lower priority.
  const showAllPreviews = useDeferredValue(true, false);
  return (
    <>
      <div className="caseList">
        {items.map((c, index) => (
          <div className="case" key={c.name}>
            <Tick
              checked={done[c.name]}
              label={c.name}
              onChange={(v) => mark([c.name], v)}
            />
            <button className="fill" onClick={() => open(c)}>
              {index < 8 || showAllPreviews ? (
                <Cube
                  flat
                  state={apply(inverse(c.alg)).replace(
                    /[UDRL]/g,
                    (k) => ({ U: "D", D: "U", L: "R", R: "L" })[k],
                  )}
                />
              ) : (
                <svg
                  className="casepic"
                  viewBox="0 0 114 114"
                  aria-hidden="true"
                />
              )}
              <span>
                <b>{c.name}</b>
                <small>{c.alg}</small>
              </span>
              <Play size={17} />
            </button>
          </div>
        ))}
      </div>
      {active && (
        <Modal title={active.name} close={() => open()}>
          <p>
            {active.group} · Match the starting pattern, then step through the
            moves.
          </p>
          <Player speed={speed} lastLayer alg={active.alg} />
          <Tick
            checked={done[active.name]}
            onChange={(v) => mark([active.name], v)}
            label={"Learned " + active.name}
          >
            Learned this algorithm
          </Tick>
        </Modal>
      )}
    </>
  );
}
const algorithmSets = ["F2L", "OLL", "PLL"];
const statuses = ["All cases", "Learned", "To learn"];
export function Algorithms({ done, mark, notation }) {
  const [set, pick] = useChoice("algorithmSet", algorithmSets, "OLL"),
    [q, search] = useState(""),
    [filter, show] = useChoice("algorithmStatus", statuses);
  const items = cases[set],
    count = items.filter((c) => done[c.name]).length;
  const results = items.filter(
    (c) =>
      (filter === "All cases" || !!done[c.name] === (filter === "Learned")) &&
      [c.name, c.group, c.alg]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="row title">
        <h1>Algorithms</h1>
        <button className="btn" onClick={notation}>
          <BookOpen /> Move notation
        </button>
      </div>
      <div className="panel">
        <div className="row stack">
          <div className="tabs">
            {algorithmSets.map((x) => (
              <button
                key={x}
                className={x === set ? "active" : ""}
                onClick={() => {
                  pick(x);
                  search("");
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <b>
            {count} of {items.length} learned ·{" "}
            {Math.round((count / items.length) * 100)}%
          </b>
        </div>
        <p>
          {
            {
              OLL: "Orient the last layer so all nine yellow stickers face up.",
              PLL: "Permute the last layer to match the side colors.",
              F2L: "Pair a corner and an edge and insert them in the front-right slot.",
            }[set]
          }{" "}
          Open any case to practice each turn.
        </p>
        <div className="filters">
          <input
            className="text"
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Search cases or moves"
            aria-label="Search cases"
          />
          <Select
            label="Status"
            value={filter}
            options={statuses}
            onChange={show}
          />
        </div>
      </div>
      <div className="panel library">
        {results.length ? (
          <CaseList items={results} done={done} mark={mark} />
        ) : (
          <p>No matching cases. Try another search or filter.</p>
        )}
      </div>
      <small>Case data from @moishy/algsets and SpeedCubeDB.</small>
    </>
  );
}
const summaries = {
  "Beginner Method": "Learn to solve your first cube, one layer at a time.",
  CFOP: "Build your cross, pair up pieces and master the last layer.",
  Roux: "Build two blocks and finish with slice moves.",
  ZZ: "Orient edges early for a smoother solve.",
  Petrus: "Build from a small block to a complete cube.",
  Reduction: "Build centers and pair edges to solve like a 3×3.",
  Yau: "Build your cross as you solve the centers.",
  Ortega: "Solve both faces before placing the corners.",
  CLL: "Finish the last layer in a single algorithm.",
  "Old Pochmann": "Trace stickers, memorize targets and solve from memory.",
};
function MethodPicker({ n, event, m, select, custom, add }) {
  const [q, search] = useState(""),
    [edit, setEdit] = useState(false),
    [name, setName] = useState(""),
    [steps, setSteps] = useState("");
  const list = methods(n, event);
  const options = unique([
    ...list,
    ...Object.keys(custom),
    ...(n === 3 ? directory : []),
  ]).filter((x) =>
    (x + (x === "CFOP" ? " fridrich" : ""))
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  if (edit)
    return (
      <div className="form">
        <p>
          Add a method or variant and track your own steps. Put each lesson or
          algorithm on a separate line.
        </p>
        <input
          className="text"
          placeholder="Method name"
          aria-label="Method name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <textarea
          className="text"
          rows="6"
          placeholder="One step per line"
          aria-label="Steps"
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
        />
        <button
          className="primary"
          disabled={
            !name.trim() ||
            !steps.trim() ||
            [...list, ...directory, ...Object.keys(custom)].includes(
              name.trim(),
            ) ||
            name.trim() in Object.prototype
          }
          onClick={() =>
            add(
              name.trim(),
              unique(
                steps
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              ),
            )
          }
        >
          Save method
        </button>
      </div>
    );
  return (
    <>
      <div className="row">
        <input
          className="text"
          type="search"
          aria-label="Find a method"
          placeholder="Find a method"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <button className="btn" onClick={() => setEdit(true)}>
          <Plus />
          Add method
        </button>
      </div>
      {options.map((x) => (
        <button className="option" key={x} onClick={() => select(x)}>
          <span>
            <b>{x === "CFOP" ? "CFOP (Fridrich)" : x}</b>
            <small>
              {custom[x]
                ? "Your custom method"
                : guided(x) || (list.includes(x) && !directory.includes(x))
                  ? summaries[x] || "Guided practice"
                  : "Reference & practice checklist"}
            </small>
          </span>
          {x === m ? <Check color="var(--blue)" /> : <ChevronRight />}
        </button>
      ))}
      {!options.length && <p>No results. Add a custom method above.</p>}
      {n === 3 && (
        <a href={wiki + "List_of_methods"} target="_blank" rel="noreferrer">
          Speedsolving method directory ↗
        </a>
      )}
    </>
  );
}
function Order({ rows, save }) {
  const [order, set] = useState(rows.map((_, i) => i)),
    [custom, edit] = useState(false);
  function move(i, d) {
    let next = [...order];
    next.splice(i + d, 0, ...next.splice(i, 1));
    set(next);
  }
  return (
    <>
      <p>Choose how you want to learn. You can change the order later.</p>
      <div className="tabs">
        <button className={!custom ? "active" : ""} onClick={() => edit(false)}>
          Recommended
        </button>
        <button className={custom ? "active" : ""} onClick={() => edit(true)}>
          Custom order
        </button>
      </div>
      {(custom ? order : rows.map((_, i) => i)).map((x, i) => (
        <div key={x} className="order">
          <span>
            {i + 1}. {rows[x].title}
          </span>
          {custom && (
            <>
              <button
                className="icon"
                disabled={!i}
                aria-label={"Move " + rows[x].title + " up"}
                onClick={() => move(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                disabled={i === rows.length - 1}
                aria-label={"Move " + rows[x].title + " down"}
                className="icon"
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
            </>
          )}
        </div>
      ))}
      <button
        className="primary full"
        onClick={() => save(custom ? order : null)}
      >
        Use this order <ArrowRight />
      </button>
    </>
  );
}
function AnimatedCube({ n }) {
  const canvas = useRef(null);
  const animation = useRef(null);
  const [paused, setPaused] = useChoice("animationPaused", [false, true]);
  const [fallback, setFallback] = useState(false);

  useLayoutEffect(() => {
    if (fallback) return;
    const player = animateCube(canvas.current, n);
    if (!player) {
      setFallback(true);
      return;
    }
    animation.current = player;
    return () => player.dispose();
  }, [n, fallback]);
  useLayoutEffect(() => {
    animation.current?.setPaused(paused);
  }, [paused, n]);

  const label = paused ? "Resume cube animation" : "Pause cube animation";
  return (
    <>
      <img
        className={fallback ? "" : "still"}
        src={"/cube" + n + ".webp"}
        alt=""
      />
      {!fallback && (
        <button
          className="cube-motion"
          aria-label={label}
          title={label}
          onClick={() => setPaused(!paused)}
        >
          <canvas ref={canvas} width="540" height="540" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
function Art({ n }) {
  return (
    <div className="art">
      <svg
        className="accents"
        viewBox="0 0 540 300"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#548afe" strokeWidth="2.4" strokeLinecap="round">
          <path
            strokeDasharray="6 8"
            d="M26 200C-5 116 138 174 95 207C58 236 39 119 162 87M364 207C516 221 504 74 448 115C423 136 484 171 525 64"
          />
          <path d="m509 73 17-11 2 19M24 184l3 17 14-10" />
        </g>
        {[
          [149, 50, 10],
          [398, 236, 12],
          [466, 56, 7],
          [61, 104, 6],
          [102, 257, 5],
          [449, 198, 5],
        ].map(([x, y, r], i) => (
          <path
            key={i}
            fill={i % 2 ? "#fff" : "#5289ff"}
            transform={"translate(" + x + " " + y + ") scale(" + r / 10 + ")"}
            d="M0-13Q1-1 11 0Q1 1 0 13Q-1 1-11 0Q-1-1 0-13"
          />
        ))}
      </svg>
      <AnimatedCube n={n} />
    </div>
  );
}
export function Learn({ done, mark, notation, go }) {
  const [[n, event], change] = usePuzzle("puzzle");
  const [methodsBy, setMethods] = useLocal("methods", {}),
    [orders, setOrders] = useLocal("orders", {}),
    [mine, setMine] = useLocal("custom", {});
  const [modal, open] = useState(""),
    [pending, setPending] = useState(""),
    [index, setIndex] = useState(0);
  const [grid, layout] = useLocal("grid", false);
  const track = n + event,
    custom = mine[track] || {},
    m = methodsBy[track] || methods(n, event)[0],
    key = track + m;
  const getRows = (x) =>
    custom[x]?.map((title) => ({
      title,
      description: "Custom practice step",
      text: "Practice this step on your cube. Check it off when you can repeat it from memory.",
      items: [],
    })) || course(n, event, x);
  const [profiles, saveProfiles] = useLocal("assessments", {});
  const profile = profiles[track];
  const raw = getRows(m);
  const rows = (orders[key] || raw.map((_, i) => i)).map((i) => ({
    ...raw[i],
    original: i,
  }));
  const ids = (r) =>
    r.items.length ? r.items.map((c) => c.name) : [key + ":" + r.original];
  const complete = (r) => ids(r).every((k) => done[k]);
  const all = unique(rows.flatMap(ids)),
    count = all.filter((k) => done[k]).length,
    pct = Math.round((count / all.length) * 100);
  const start =
    profile?.path === m
      ? Math.max(
          0,
          rows.findIndex((r) => r.original === profile.start),
        )
      : 0;
  const remaining = rows.findIndex((r, i) => i >= start && !complete(r));
  const next = remaining < 0 ? rows.findIndex((r) => !complete(r)) : remaining,
    current = rows[index];
  const steps = rows.filter(complete).length;
  function begin(i = Math.max(next, 0)) {
    if (!profile && !count) open("assessment");
    else lesson(i);
  }
  function lesson(i) {
    setIndex(i);
    open("lesson");
  }
  function select(x) {
    setPending(x);
    if (x === "Beginner Method" || x === "Reduction") {
      setMethods({ ...methodsBy, [track]: x });
      open("");
    } else open("order");
  }
  const stage = (r) =>
    m === "Beginner Method" && event !== "Blindfolded"
      ? n === 2
        ? r.original
        : r.original - (event === "One-handed" ? 2 : 0)
      : Math.min(7, r.original + 1);
  return (
    <>
      <div className="row title">
        <h1>Learning hub</h1>
        <Filters
          n={n}
          event={event}
          change={(n, event) => change([n, event])}
        />
      </div>
      <section className="hero" data-enter>
        <Art n={n} />
        <div className="heroCopy">
          <div className="meta">
            <Layers size={17} /> {rows.length} steps <i /> <Clock3 size={17} />{" "}
            {Math.max(
              10,
              Math.round((rows.length * 5 + all.length * 0.6) / 5) * 5,
            )}{" "}
            min est.
          </div>
          <h2>{m}</h2>
          <p>
            {event === "One-handed"
              ? "Practice your grip, finger tricks and one-handed solves."
              : summaries[m] || "Practice each stage and track your progress."}
          </p>
          <div className="filters">
            <button className="primary" onClick={() => begin()}>
              {next < 0
                ? "Review lessons"
                : count || profile
                  ? "Continue learning"
                  : "Start learning"}
              <ArrowRight />
            </button>
            <button className="btn" onClick={() => open("method")}>
              <ArrowLeftRight />
              Change method
            </button>
          </div>
        </div>
      </section>
      <div className="workspace">
        <div className="path">
          <div className="row subtitle">
            <h2>Learning path</h2>
            <div className="switch">
              {m !== "Beginner Method" && (
                <button
                  className="icon"
                  aria-label="Change learning order"
                  onClick={() => select(m)}
                >
                  <Settings2 />
                </button>
              )}
              <button
                className={"icon " + (!grid ? "chosen" : "")}
                aria-label="List view"
                onClick={() => layout(false)}
              >
                <List />
              </button>
              <button
                className={"icon " + (grid ? "chosen" : "")}
                aria-label="Grid view"
                onClick={() => layout(true)}
              >
                <Grid2X2 />
              </button>
            </div>
          </div>
          <div className={grid ? "steps grid" : "steps"}>
            {rows.map((r, i) => (
              <div
                className={
                  "step " + (complete(r) ? "done" : i === next ? "next" : "")
                }
                key={r.original}
              >
                <span className="node">
                  {complete(r) ? <Check size={17} /> : i + 1}
                </span>
                <article>
                  <button className="openLesson" onClick={() => begin(i)}>
                    <Cube n={n} stage={stage(r)} />
                    <span>
                      <b id={"lesson-" + i}>{r.title}</b>
                      <small>{r.description}</small>
                    </span>
                    <ChevronRight />
                  </button>
                  {r.items.length ? (
                    <button className="caseCount" onClick={() => begin(i)}>
                      {ids(r).filter((k) => done[k]).length} / {r.items.length}
                    </button>
                  ) : (
                    <Tick
                      checked={complete(r)}
                      label={r.title}
                      labelledBy={"lesson-" + i}
                      onChange={(v) => mark(ids(r), v)}
                    />
                  )}
                </article>
              </div>
            ))}
          </div>
        </div>
        <aside>
          <div className="panel progress">
            <div className="row">
              <h3>Your progress</h3>
              <ChartNoAxesColumn
                color="var(--blue)"
                size={22}
                strokeWidth={2.7}
              />
            </div>
            <div className="metrics">
              <div className="ring" style={{ "--pct": pct + "%" }}>
                <b>{pct}%</b>
              </div>
              <div>
                <b>
                  {steps} of {rows.length} steps
                </b>
                <small>
                  {all.length > rows.length
                    ? count + " of " + all.length + " skills learned"
                    : next === -1
                      ? "Course complete"
                      : count || profile
                        ? "Keep practicing"
                        : "Ready to start"}
                </small>
              </div>
            </div>
            <div className="segments">
              {rows.map((r) => (
                <div key={r.original}>
                  <div
                    style={{
                      width:
                        (ids(r).filter((k) => done[k]).length / ids(r).length) *
                          100 +
                        "%",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="panel tools">
            <h3>Quick tools</h3>
            {[
              [
                ChartNoAxesColumn,
                profile ? "Retake assessment" : "Skill assessment",
                () => open("assessment"),
              ],
              [BookOpen, "Move notation", notation],
              [Timer, "Practice timer", () => go("Timer")],
              [ScanLine, "Cube solver", () => go("Solver")],
              [LibraryBig, "Algorithm library", () => go("Algorithms")],
            ].map(([Icon, name, action]) => (
              <button key={name} onClick={action}>
                <span>
                  <Icon />
                </span>
                {name}
                <ChevronRight />
              </button>
            ))}
          </div>
          <div className="tip">
            <h3>
              <Lightbulb />
              Practice tip
            </h3>
            <p>
              {profile?.primer
                ? "Play one move at a time. Say the face and direction aloud, then copy the turn on your cube."
                : profile?.speed === 1.5
                  ? "Time three solves. Pick the transition where you pause longest and practice just those turns."
                  : "Try a slow solve with no pauses. Look for the next piece while your hands finish the current move."}
            </p>
          </div>
        </aside>
      </div>
      {modal === "assessment" && (
        <Modal title="Skill assessment" close={() => open("")}>
          <Assessment
            n={n}
            event={event}
            current={m}
            getRows={getRows}
            save={(result) => {
              saveProfiles({ ...profiles, [track]: result });
              setMethods({ ...methodsBy, [track]: result.path });
              setIndex(
                orders[track + result.path]?.indexOf(result.start) ??
                  result.start,
              );
              open(result.primer ? "primer" : "lesson");
            }}
          />
        </Modal>
      )}
      {modal === "primer" && (
        <Modal title="Move notation" close={() => open("")}>
          <Notation speed={profile.speed} />
          <button className="primary full" onClick={() => lesson(index)}>
            Begin lesson <ArrowRight />
          </button>
        </Modal>
      )}
      {modal === "method" && (
        <Modal title="Choose a method" close={() => open("")}>
          <MethodPicker
            {...{ n, event, m, custom, select }}
            add={(name, steps) => {
              setMine({ ...mine, [track]: { ...custom, [name]: steps } });
              select(name);
            }}
          />
        </Modal>
      )}
      {modal === "order" && (
        <Modal title={pending + " learning order"} close={() => open("")}>
          <Order
            rows={getRows(pending)}
            save={(order) => {
              setOrders({ ...orders, [track + pending]: order });
              setMethods({ ...methodsBy, [track]: pending });
              open("");
            }}
          />
        </Modal>
      )}
      {modal === "lesson" && current && (
        <Modal key={index} title={current.title} close={() => open("")}>
          <div className="row lessonMeta">
            <strong>
              Step {index + 1} of {rows.length}
            </strong>
            <button onClick={notation}>
              <BookOpen size={16} />
              Move notation
            </button>
          </div>
          {!current.items.length && (
            <div className="goal">
              <Cube n={n} stage={stage(current)} />
              <b>
                {current.description}
                {n === 3 &&
                  m === "Beginner Method" &&
                  [1, 2, 3].includes(stage(current)) && (
                    <small>
                      Goal shown from the white side. Keep white underneath as
                      you solve.
                    </small>
                  )}
              </b>
            </div>
          )}
          {current.text.split("\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {m === "Beginner Method" && n === 3 && stage(current) === 0 && (
            <>
              <p>
                Watch the last white edge move from the bottom to the top with a
                half turn of the front face.
              </p>
              <Player
                speed={profile?.speed}
                alg="F2"
                initial={apply("R2 B2 L2")}
                lastLayer
              />
            </>
          )}
          {current.alg && (
            <Player
              n={n}
              speed={profile?.speed}
              alg={current.alg}
              lastLayer={
                (m === "Beginner Method" && (n === 2 || stage(current) >= 1)) ||
                m === "CFOP"
              }
            />
          )}
          {current.alternate && (
            <details>
              <summary>
                {m === "Beginner Method"
                  ? "Practice the left slot"
                  : "Practice the other insertion"}
              </summary>
              <Player
                speed={profile?.speed}
                alg={current.alternate}
                lastLayer
              />
            </details>
          )}
          {current.link && (
            <a href={current.link} target="_blank" rel="noreferrer">
              Open illustrated reference <ExternalLink size={15} />
            </a>
          )}
          {current.items.length ? (
            <CaseList
              speed={profile?.speed}
              items={current.items}
              done={done}
              mark={mark}
            />
          ) : (
            <Tick
              checked={complete(current)}
              label="Step complete"
              onChange={(v) => mark(ids(current), v)}
            >
              Step complete
            </Tick>
          )}
          <div className="row">
            <button
              className="btn"
              disabled={!index}
              onClick={() => lesson(index - 1)}
            >
              Previous
            </button>
            <button
              className="primary"
              onClick={() =>
                index + 1 < rows.length ? lesson(index + 1) : open("")
              }
            >
              {index + 1 === rows.length ? "Back to path" : "Next step"}
              <ArrowRight />
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
