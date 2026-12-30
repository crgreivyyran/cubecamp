import React, { useLayoutEffect, useMemo, useRef } from "react";
import { turnGeometry } from "./cube";
import { cubeTiles, paintCube } from "./cubeRenderer";

export const defaultCamera = [39, 29];

export function CubeCanvas({
  n,
  state,
  token,
  progress = 0,
  camera = defaultCamera,
  className,
  resolution = 660,
}) {
  const canvas = useRef();
  const tiles = useMemo(() => cubeTiles(n, state), [n, state]);
  const turn = useMemo(
    () => (token ? turnGeometry(token, n) : null),
    [token, n],
  );
  useLayoutEffect(() => {
    const ctx = canvas.current.getContext("2d");
    if (!ctx) return;
    const radians = Math.PI / 180;
    const angle = turn ? ((turn.quarters * Math.PI) / 2) * progress : 0;
    paintCube(
      ctx,
      n,
      tiles,
      turn,
      angle,
      camera[0] * radians,
      camera[1] * radians,
    );
  }, [tiles, n, turn, progress, camera]);

  return (
    <canvas
      className={className}
      ref={canvas}
      width={resolution}
      height={resolution}
      aria-hidden="true"
    />
  );
}
