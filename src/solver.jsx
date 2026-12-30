import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  Shuffle,
  RotateCcw,
  BookOpen,
  Check,
  ArrowRight,
} from "lucide-react";
import { Cube, Player, Modal, useChoice } from "./ui";
import { faces, colors, names, solved, scramble, apply, tokens } from "./cube";
import cvURL from "@techstark/opencv-js/dist/opencv.js?url";

let loading;
function loadCV() {
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = cvURL;
      script.onload = () => resolve(window.cv);
      script.onerror = () => {
        loading = undefined;
        reject(Error("OpenCV could not load. Check your connection."));
      };
      document.head.append(script);
    });
  return loading;
}
function identify([r, g, b]) {
  const max = Math.max(r, g, b),
    range = max - Math.min(r, g, b);
  if (range < max * 0.26 || max < 42) return "U";
  const hue =
    (360 +
      60 *
        (max === r
          ? (g - b) / range
          : max === g
            ? 2 + (b - r) / range
            : 4 + (r - g) / range)) %
    360;
  return hue < 14 || hue > 315
    ? "R"
    : hue < 39
      ? "L"
      : hue < 78
        ? "D"
        : hue < 171
          ? "F"
          : "B";
}
function sample(cv, video) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 300;
  const w = video.videoWidth,
    h = video.videoHeight,
    s = Math.min(w, h) * 0.84;
  canvas
    .getContext("2d")
    .drawImage(video, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 300, 300);
  const frame = cv.imread(canvas);
  try {
    return Array.from({ length: 9 }, (_, i) => {
      const patch = frame.roi(
        new cv.Rect(100 * (i % 3) + 30, Math.floor(i / 3) * 100 + 30, 40, 40),
      );
      try {
        return identify(cv.mean(patch));
      } finally {
        patch.delete();
      }
    });
  } finally {
    frame.delete();
  }
}
function Scanner({ close, save }) {
  const video = useRef(),
    cv = useRef();
  const [error, fail] = useState(""),
    [ready, enable] = useState(false),
    [index, next] = useState(0),
    [state, set] = useState([]),
    [preview, view] = useState(null);
  useEffect(() => {
    let stream,
      closed = false;
    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw Error(
            "Camera access requires HTTPS or localhost and a compatible browser.",
          );
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (closed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        video.current.srcObject = stream;
        await video.current.play();
        cv.current = await loadCV();
        if (!cv.current?.Mat)
          throw Error("OpenCV could not initialize. Use the manual editor.");
        enable(true);
      } catch (e) {
        stream?.getTracks().forEach((t) => t.stop());
        fail(
          e.name === "NotAllowedError"
            ? "Allow camera access in your browser or use manual entry."
            : e.name === "NotFoundError"
              ? "No camera detected. Use manual entry."
              : e.message,
        );
      }
    }
    start();
    return () => {
      closed = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  const up = ["Blue", "White", "White", "Green", "White", "White"][index];
  function capture() {
    try {
      const detected = sample(cv.current, video.current);
      detected[4] = faces[index];
      view(detected);
    } catch {
      fail(
        "Could not read the frame. Reopen the camera or enter colors manually.",
      );
    }
  }
  function accept() {
    const result = [...state, ...preview];
    if (index === 5) {
      save(result.join(""));
      close();
      return;
    }
    set(result);
    view(null);
    next(index + 1);
  }
  return (
    <Modal title={"Scan face " + (index + 1) + " of 6"} close={close}>
      {error ? (
        <>
          <p role="alert">{error}</p>
          <button className="primary" onClick={close}>
            Manual entry
          </button>
        </>
      ) : (
        <>
          <p>
            Point the <b>{names[index].toLowerCase()} center</b> at the camera
            with the <b>{up.toLowerCase()} face on top</b>. Fit the stickers
            inside the grid in even light.
          </p>
          <div className="camera">
            <video ref={video} muted playsInline />
            <div className="mask">
              {Array.from({ length: 9 }, (_, i) => (
                <div
                  key={i}
                  style={{ background: preview ? colors[preview[i]] : "" }}
                />
              ))}
            </div>
          </div>
          <p>
            {preview
              ? "Check the colors. You can edit individual stickers after all six faces."
              : "Frames are processed locally with OpenCV.js."}
          </p>
          {preview ? (
            <div className="row">
              <button className="btn" onClick={() => view(null)}>
                Retake
              </button>
              <button className="primary" onClick={accept}>
                {index === 5 ? "Review cube" : "Next face"}
                <ArrowRight />
              </button>
            </div>
          ) : (
            <button
              className="primary full"
              disabled={!ready}
              onClick={capture}
            >
              <Camera />
              {ready ? "Capture face" : "Starting camera…"}
            </button>
          )}
        </>
      )}
    </Modal>
  );
}
export default function Solver({ notation }) {
  const [state, set] = useState(solved),
    [paint, pick] = useState("U"),
    [limit, mode] = useChoice("solverLimit", [21, 20]),
    [camera, scan] = useState(false);
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [moves, result] = useState("");
  const worker = useRef(),
    out = useRef();
  useEffect(() => () => worker.current?.terminate(), []);
  function edit(s) {
    fail("");
    result("");
    set(s);
  }
  function solve() {
    if (state === solved) {
      fail("Already solved. Enter your colors or try a scramble.");
      return;
    }
    if ([...faces].some((f) => state.split(f).length !== 10)) {
      fail(
        "Each color needs exactly 9 stickers. Check the counts above the cube.",
      );
      return;
    }
    wait(true);
    fail("");
    result("");
    const w = new Worker(new URL("./solver.worker.js", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    function stop() {
      w.terminate();
      wait(false);
    }
    w.onerror = (e) => {
      console.error(e.message);
      stop();
      fail("Solver failed to load. Refresh and try again.");
    };
    w.onmessage = ({ data }) => {
      stop();
      if (data.error) fail(data.error);
      else {
        result(data.moves);
        requestAnimationFrame(() =>
          out.current?.scrollIntoView({ block: "center" }),
        );
      }
    };
    w.postMessage({ state, limit });
  }
  return (
    <>
      <div className="row title">
        <h1>3×3 solver</h1>
        <button className="btn" onClick={notation}>
          <BookOpen />
          Move notation
        </button>
      </div>
      <div className="solveLayout">
        <div className="panel">
          <div className="row">
            <h2>Cube colors</h2>
            <button
              className="primary"
              disabled={busy}
              onClick={() => scan(true)}
            >
              <Camera />
              Scan cube
            </button>
          </div>
          <p>
            Select a color, then tap a sticker. Keep white on top and green
            facing you. The faces unfold around green.
          </p>
          <div className="palette">
            {[...faces].map((f, i) => (
              <button
                key={f}
                className={paint === f ? "paint" : ""}
                onClick={() => pick(f)}
                aria-label={names[i]}
              >
                <span style={{ background: colors[f] }}>
                  {paint === f && <Check />}
                </span>
                {state.split(f).length - 1}
              </button>
            ))}
          </div>
          <div className="net">
            {[...faces].map((f, i) => (
              <div
                key={i}
                style={{
                  gridArea: ["1/2", "2/3", "2/2", "3/2", "2/1", "2/4"][i],
                }}
              >
                {[...state.slice(9 * i, 9 * i + 9)].map((c, j) => (
                  <button
                    key={j}
                    disabled={busy || j === 4}
                    style={{ background: colors[c] }}
                    aria-label={
                      names[i] +
                      " face sticker " +
                      (j + 1) +
                      ", " +
                      names[faces.indexOf(c)]
                    }
                    onClick={() =>
                      edit(
                        state.slice(0, 9 * i + j) +
                          paint +
                          state.slice(9 * i + j + 1),
                      )
                    }
                  >
                    {j === 4 ? f : ""}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="row">
            <button
              disabled={busy}
              className="btn"
              onClick={() => edit(solved)}
            >
              <RotateCcw />
              Reset
            </button>
            <button
              disabled={busy}
              className="btn"
              onClick={() => edit(apply(scramble(3)))}
            >
              <Shuffle />
              Try a scramble
            </button>
          </div>
        </div>
        <div className="panel" ref={out}>
          <h2>Solution</h2>
          <p>
            Kociemba two-phase search. Regular mode allows up to 21 moves. A
            20-move search may take longer.
          </p>
          <div className="tabs">
            {[21, 20].map((x) => (
              <button
                key={x}
                disabled={busy}
                className={limit === x ? "active" : ""}
                onClick={() => {
                  mode(x);
                  edit(state);
                }}
              >
                {x === 21 ? "Regular" : "20 moves"}
              </button>
            ))}
          </div>
          {!moves && (
            <div className="preview">
              <Cube state={state} />
            </div>
          )}
          {busy ? (
            <button
              className="btn full"
              onClick={() => {
                worker.current?.terminate();
                wait(false);
              }}
            >
              Cancel search
            </button>
          ) : (
            <button className="primary full" onClick={solve}>
              Solve cube <ArrowRight />
            </button>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {moves && (
            <>
              <p>
                <b>{tokens(moves).length} moves.</b> Hold white up and green in
                front. Follow each move from that orientation.
              </p>
              <Player key={moves} initial={state} alg={moves} />
            </>
          )}
        </div>
      </div>
      {camera && <Scanner close={() => scan(false)} save={edit} />}
    </>
  );
}
