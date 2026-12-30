import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, X, Box, Hand, ScanFace, EyeOff } from "lucide-react";
import { Player } from "./Player";
export { Player };
import { colors, solved, solvedCube } from "./cube";
import { CubeCanvas } from "./CubeCanvas";
import { sizes, sizeName, eventList, validPuzzle } from "./courses";

import { useChoice, useLocal } from "./storage";
export { useChoice, useLocal };
export function usePuzzle(key) {
  return useLocal(key, [3, "Standard"], validPuzzle);
}
export function Modal({ title, close, children, wide }) {
  const el = useRef();
  useEffect(() => {
    const d = el.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={el}
      className={wide ? "wide" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
      aria-label={title}
    >
      <div className="dialogInner">
        <div className="row dialogTop">
          <h2>{title}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Select({
  label,
  value,
  options,
  onChange,
  icon: Icon,
  format = (x) => x,
}) {
  return (
    <label className="select">
      {Icon && <Icon size={19} />}
      <span aria-hidden="true">{format(value)}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((x) => (
          <option value={x} key={x}>
            {format(x)}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}
export function Filters({ n, event, change, disabled = false }) {
  return (
    <div className="filters" inert={disabled}>
      <Select
        icon={Box}
        label="Cube size"
        value={n}
        options={sizes}
        format={sizeName}
        onChange={(x) => change(...validPuzzle([+x, event]))}
      />
      <Select
        icon={
          event === "One-handed"
            ? Hand
            : event.includes("lind")
              ? EyeOff
              : ScanFace
        }
        label="Solve type"
        value={event}
        options={eventList(n)}
        onChange={(x) => change(n, x)}
      />
    </div>
  );
}
export function Tick({ checked, onChange, label, children, labelledBy }) {
  return (
    <label
      className={children ? "tick master" : "tick"}
      title={checked ? "Mark incomplete" : "Mark complete"}
    >
      <input
        type="checkbox"
        aria-labelledby={labelledBy}
        aria-label={label}
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {children}
    </label>
  );
}
// Keep the white-side goal view for the first layers. When yellow is up,
// keep green facing forward, as in the guided turn examples.
function goalState(n, stage) {
  const yellowUp = n === 3 ? stage === 0 || stage >= 4 : n === 2 && stage > 0;
  return [...solvedCube(n)]
    .map((face, index) => {
      const c = yellowUp
        ? { U: "D", D: "U", L: "R", R: "L" }[face] || face
        : face;
      const i = index % (n * n),
        row = Math.floor(i / n),
        col = i % n;
      if (n === 3) {
        if (face === "U") {
          if (stage === 0) return i === 4 ? "D" : i % 2 ? "U" : "X";
          if (stage === 1 || stage === 4) return i === 4 || i % 2 ? c : "X";
        } else {
          if (stage === 0) return i === 4 ? c : "X";
          if (stage === 1) return col === 1 && row < 2 ? c : "X";
          if (stage === 2) return row === 0 || i === 4 ? c : "X";
          if (stage === 3) return row < 2 ? c : "X";
          if (stage >= 4 && stage < 7 && row === 0 && (stage < 6 || col === 1))
            return "X";
        }
      } else if (n === 2) {
        if (
          face !== "U" &&
          ((stage === 0 && row === 1) || (stage === 1 && row === 0))
        )
          return "X";
      } else if (
        stage < 3 &&
        (row === 0 || col === 0 || row === n - 1 || col === n - 1)
      )
        return "X";
      return c;
    })
    .join("");
}

export function Cube({ state = solved, n = 3, stage = -1, flat = false }) {
  if (!flat)
    return (
      <CubeCanvas
        className="cube"
        resolution={288}
        n={n}
        state={stage === -1 ? state : goalState(n, stage)}
      />
    );
  // Algorithm recognition diagrams intentionally show the entire top face.
  const top = Array.from({ length: 9 }, (_, i) => {
    const a = Math.floor(i / 3),
      b = i % 3;
    return (
      <rect
        key={i}
        x={b * 30 + 1}
        y={a * 30 + 1}
        width="28"
        height="28"
        rx="4"
        fill={colors[state[i]]}
        stroke="#202b40"
        strokeWidth="2.4"
      />
    );
  });
  return (
    <svg viewBox="-12 -12 114 114" className="casepic" aria-hidden="true">
      {top}
      {[20, 19, 18, 11, 10, 9, 47, 46, 45, 38, 37, 36].map((v, i) => (
        <rect
          key={i}
          transform={
            "rotate(" + [0, -90, 180, 90][Math.floor(i / 3)] + " 45 45)"
          }
          x={61 - (i % 3) * 30}
          y="93"
          width="28"
          height="8"
          rx="2"
          fill={colors[state[v]]}
          stroke="#202b40"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}
const notationMoves = "R L U D F B M E S x y z r f".split(" ");
export function Notation({ speed = 1 }) {
  const [t, set] = useChoice("notationMove", notationMoves);
  return (
    <>
      <p>
        Face the side you want to turn. A letter means a clockwise quarter turn,
        a prime (′) reverses it, and 2 means a half turn.
      </p>
      <div className="moves">
        {notationMoves.map((m) => (
          <button
            className={t === m ? "current" : ""}
            key={m}
            onClick={() => set(m)}
          >
            {m}
          </button>
        ))}
      </div>
      <Player
        speed={speed}
        key={t}
        initial={solved}
        alg={t + " " + t + "' " + t + "2"}
      />
      <p>
        R right · L left · U up · D down · F front · B back. Lowercase faces or
        w include the neighboring layer. A leading number gives the width, as in
        3Rw.
      </p>
      <p>
        M, E and S are middle slices turning like L, D and F. Rotate the whole
        cube like R, U or F for x, y or z.
      </p>
    </>
  );
}
