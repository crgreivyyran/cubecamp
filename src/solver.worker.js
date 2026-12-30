import min2phase from "min2phase.js";
import { apply, solved } from "./cube";
self.onmessage = ({ data: { state, limit } }) => {
  try {
    const moves = new min2phase.Search()
      .solution(state, limit, 1e9, 0, 0)
      .trim()
      .replace(/\s+/g, " ");
    if (moves.startsWith("Error") || apply(moves, state) !== solved) {
      self.postMessage({
        error:
          moves === "Error 7" || moves === "Error 8"
            ? "Search limit reached. Try the regular solver."
            : "This arrangement is impossible. Check the face orientations, edge pairs and corner colors.",
      });
    } else self.postMessage({ moves });
  } catch (e) {
    console.error(e);
    self.postMessage({
      error: "Could not solve this state. Check each face and try again.",
    });
  }
};
