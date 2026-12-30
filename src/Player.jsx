import React, { useRef, useMemo, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Play,
  Pause,
  Hand,
} from "lucide-react";
import { solvedCube, tokens, apply, inverse, move, describe } from "./cube";
import { CubeCanvas, defaultCamera } from "./CubeCanvas";
import "./player.css";
import { useChoice } from "./storage";
const speeds = [0.5, 0.75, 1, 1.5, 2];

export function Player({ alg, initial, lastLayer = false, n = 3, speed = 1 }) {
  const list = useMemo(() => tokens(alg), [alg]);
  const states = useMemo(() => {
    let start = initial || apply(inverse(alg), solvedCube(n));
    if (lastLayer)
      start = start.replace(
        /[UDRL]/g,
        (c) => ({ U: "D", D: "U", L: "R", R: "L" })[c],
      );
    const frames = [start];
    for (const token of list) frames.push(move(frames.at(-1), token));
    return frames;
  }, [initial, lastLayer, alg, list, n]);
  const [position, setPosition] = useState(0),
    [destination, aim] = useState(null),
    [preferredRate, setRate] = useChoice("playbackSpeed", speeds, null);
  const rate = preferredRate ?? speed;
  const [camera, look] = useState(defaultCamera),
    drag = useRef();
  const at = Math.floor(position),
    token = list[at],
    fraction = position - at;
  // Hold the committed grid between moves so each turn ends on the exact
  // same geometry as the first frame of the following move.
  const t = Math.min(1, fraction * 1.32);
  const landed = t === 1;
  const playing = destination !== null;
  const target = destination?.to;
  useEffect(() => {
    if (!playing) return;
    let frame,
      previous = performance.now(),
      cursor = position;
    function tick(now) {
      const index =
        target < cursor ? Math.ceil(cursor) - 1 : Math.floor(cursor);
      const delta =
        (Math.max(0, Math.min(60, now - previous)) * rate) /
        (list[index]?.includes("2") ? 1500 : 1100);
      previous = now;
      cursor =
        target < cursor
          ? Math.max(target, cursor - delta)
          : Math.min(target, cursor + delta);
      setPosition(cursor);
      if (cursor === target) aim(null);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [destination, rate, list]);
  function seek(i) {
    aim(null);
    setPosition(i);
  }
  function orbit(dx, dy) {
    look(([yaw, pitch]) => [yaw - dx, Math.max(-90, Math.min(90, pitch - dy))]);
  }
  return (
    <div className="player">
      <div className="row orbitBar">
        <span>
          <Hand size={15} /> Drag to rotate
        </span>
        <button onClick={() => look(defaultCamera)}>Reset view</button>
      </div>
      <div
        className="orbit"
        role="group"
        aria-label={
          n +
          " by " +
          n +
          " 3D cube. Drag or use arrow keys to rotate the view."
        }
        tabIndex={0}
        onKeyDown={(e) => {
          const d = {
            ArrowLeft: [-15, 0],
            ArrowRight: [15, 0],
            ArrowUp: [0, -15],
            ArrowDown: [0, 15],
          }[e.key];
          if (d) {
            e.preventDefault();
            orbit(...d);
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [e.clientX, e.clientY];
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (!drag.current) return;
          orbit(
            (e.clientX - drag.current[0]) * 0.6,
            (drag.current[1] - e.clientY) * 0.6,
          );
          drag.current = [e.clientX, e.clientY];
        }}
      >
        <CubeCanvas
          n={n}
          state={states[landed ? at + 1 : at]}
          token={landed ? null : token}
          progress={t * t * (3 - 2 * t)}
          camera={camera}
        />
      </div>
      <p aria-live="polite">
        {token ? (
          <>
            <b>{token}</b> {describe(token)}
          </>
        ) : (
          "Sequence complete."
        )}
      </p>
      <div className="controls">
        <button className="icon" aria-label="Restart" onClick={() => seek(0)}>
          <RotateCcw />
        </button>
        <button
          className="icon"
          disabled={!position}
          aria-label="Previous move"
          onClick={() => aim({ to: Math.ceil(position) - 1 })}
        >
          <ChevronLeft />
        </button>
        <button
          className="primary round"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => {
            if (!token) setPosition(0);
            aim(playing ? null : { to: list.length });
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button
          className="icon"
          disabled={!token}
          aria-label="Next move"
          onClick={() => aim({ to: at + 1 })}
        >
          <ChevronRight />
        </button>
        <select
          aria-label="Playback speed"
          value={preferredRate ?? ""}
          onChange={(e) =>
            setRate(e.target.value ? Number(e.target.value) : null)
          }
        >
          <option value="">Auto {speed}×</option>
          {speeds.map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
      </div>
      <div className="moves">
        {list.map((m, i) => (
          <button
            key={i}
            className={i === at ? "current" : i < at ? "played" : ""}
            aria-label={"Play move " + (i + 1) + " " + m}
            onClick={() => {
              seek(i);
              aim({ to: i + 1 });
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <small>
        Move {Math.min(at + 1, list.length)} of {list.length}
      </small>
    </div>
  );
}
