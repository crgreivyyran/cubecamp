import cases from "./cases.json" with { type: "json" };
export { cases };
const step = (
  title,
  description,
  text,
  alg = "",
  link = "",
  items = [],
  alternate = "",
) => ({
  title,
  description,
  text,
  alg,
  link,
  items,
  alternate,
});
const book = "https://rubiks.com/solve-guide",
  jp = "https://jperm.net/";
const sune = "R U R' U R U2 R'",
  trigger = "R U R' U'",
  tperm = "R U R' U' R' F R2 U' R' U' R U R' F'";
const beginner = [
  step(
    "The white daisy",
    "Build a daisy around the yellow center.",
    "Hold yellow on top. Find an edge with a white sticker. Edges have two colors and sit between corners. Ignore the white corners for now.\nIf the white sticker faces down, turn its side face twice. If it sits in the middle row, turn the adjacent face until white points up. If it faces sideways in the top or bottom row, turn that face once to bring it to the middle first.\nBefore moving each petal up, turn the top to leave an empty space above it. Stop when four white edges surround the yellow center.",
    "",
    book,
  ),
  step(
    "The white cross",
    "Match each white edge with its center.",
    "Keep yellow on top. Look at the second color on a petal and turn the top until that color meets its center. You should see a vertical pair of matching stickers.\nTurn that entire side twice. The white sticker now faces down. Do this for all four petals. Check underneath for a white plus and check that all four side colors still match.",
    "F2",
    book,
  ),
  step(
    "White corners",
    "Complete the first layer of your cube.",
    "Keep white underneath. Find a top corner with white and identify its other two colors. Rotate the whole cube so those two centers are front and right. Place the corner just above the space between them.\nRepeat the four moves below until it drops into place with white down. Finish each group of four. If a corner is stuck in the wrong bottom slot, hold that slot at front right and do the moves once to lift it out. Repeat for all four corners.",
    trigger,
    book,
  ),
  step(
    "The middle layer",
    "Place the four edges without yellow.",
    "Find a top edge without yellow. Match its front sticker to the front center by turning U. Check if the upper sticker matches the center on your right or left.\nFor the right slot use the sequence below. For the left slot use U′ L′ U L U F U′ F′. If all remaining edges are stuck, insert a yellow edge into a wrong slot to release one. Keep white down.",
    "U R U' R' U' F' U F",
    book,
    [],
    "U' L' U L U F U' F'",
  ),
  step(
    "The yellow cross",
    "Turn the yellow edges face up.",
    "Ignore corners. For two opposite yellow edges, hold the line horizontally across the top. For two adjacent edges, put them at the back and left of the top. For a dot, start from any side.\nDo the sequence once, look again and adjust the top before repeating. Stop when the yellow cross appears. The side colors will be fixed later.",
    "F R U R' U' F'",
    book,
  ),
  step(
    "The yellow face",
    "Orient the four yellow corners.",
    "Count yellow corners that face up. With one, put it at the front left of the top. With none, put a left-facing yellow sticker at that position. With two, put a front-facing yellow sticker there.\nPerform the sequence, then count and position again. Stop at four. The side stickers can still be out of order.",
    sune,
    book,
  ),
  step(
    "Yellow corners",
    "Move the corners into their final positions.",
    "Look for two matching corner stickers on one side of the top row. Hold that pair on the left. If there is no pair, run the sequence once from any side, then find the pair and put it on the left.\nUse this T permutation to swap the two corners on the right. Turn the top until all four pairs match their centers.",
    tperm,
    book,
  ),
  step(
    "The final edges",
    "Cycle the last edges to finish the cube.",
    "Find a fully solved side and hold it at the back with yellow up. If no side is solved, run the sequence once, then move the solved side to the back.\nRun the moves once or twice, keeping that side at the back. Check all six faces. Try the next solve with fewer glances at the instructions.",
    "R U' R U R U R U' R' U' R2",
    book,
  ),
];
const cross = step(
  "Cross",
  "Plan all four edges before your first turn.",
  "Build on the bottom. Locate each white edge and imagine where its side color belongs. Insert opposite edges first, then fill the gaps. Check that the sides match.\nStart by planning two pieces in inspection, close your eyes and execute. Add one piece each time you succeed. Aim for eight moves or fewer.",
  "",
  jp + "3x3/cfop/cross",
);
const pairs = step(
  "F2L",
  "Pair corners and edges in the first two layers.",
  "Find a white corner and the edge with the same two side colors. Bring both to the top. Hide the corner with a side turn, move the edge next to it and undo the side turn.\nWhen a joined pair sits above a free slot, move it away, open the slot, slide it back and close the slot. Repeat for all four slots. Use the F2L library to drill individual cases.",
  "U R U' R'",
  jp + "3x3/cfop/f2l",
);
const corners = cases.OLL.filter((c) =>
  [21, 22, 23, 24, 25, 26, 27].includes(+c.name.split(" ")[1]),
);
const edges = cases.PLL.filter((c) => /^(Ua|Ub|Z|H) /.test(c.name));
const sets = [
  step(
    "2-look OLL",
    "Orient the edges, then the corners.",
    "Keep yellow up. Choose the line, L or dot to build a cross. Next match the yellow corners to one of the seven patterns. Rotate U to line up the case before starting.",
    "",
    jp + "algs/2look/oll",
    [...cases.EOLL, ...corners],
  ),
  step(
    "2-look PLL",
    "Position corners, then cycle edges.",
    "Use T for adjacent corners with the matching pair on the left, or Y for diagonal corners. Align the top. Use Ua or Ub for a three-cycle, H for opposite swaps or Z for adjacent swaps.",
    "",
    jp + "algs/2look/pll",
    [...cases.PLL.filter((c) => /^[TY] /.test(c.name)), ...edges],
  ),
  step(
    "Full OLL",
    "Recognize all 57 last-layer orientations.",
    "Match yellow stickers on top and around the sides. Turn the top until the pattern matches. Execute the moves, keeping the same front. Rehearse similar shapes in pairs.",
    "",
    jp + "algs/oll",
    cases.OLL,
  ),
  step(
    "Full PLL",
    "Learn all 21 last-layer permutations.",
    "Look for matching pairs of corners and solid blocks of color on adjacent sides. Align the pattern, execute once, and finish with a top turn if needed.",
    "",
    jp + "algs/pll",
    cases.PLL,
  ),
];
const oh = [
  step(
    "One-handed grip",
    "Find a steady grip and keep turns relaxed.",
    "Rest the cube between thumb and middle finger. With the left hand, use the index for top turns and little finger for right turns. Mirror for the right hand.\nTurn slowly and let each layer align. Try the four moves six times on a solved cube to return to the start.",
    trigger,
    jp + "oh",
  ),
  step(
    "One-handed finger tricks",
    "Practice turning without changing grip.",
    "Work through this sequence with one hand. Split at the double turn. Use two flicks for U2. Slow down when a turn catches and practice the transition five times.\nPlan a cross that uses your comfortable faces, then do a full solve using the next lessons.",
    sune,
    jp + "oh",
  ),
];
const bld = [
  step(
    "Sticker lettering",
    "Give every sticker a fixed letter.",
    "Keep white up and green front. Assign A–D to the top face, E–H left, I–L front, M–P right, Q–T back, U–X bottom. For each face read clockwise from the upper edge. Repeat separately for corners from the upper left.\nPractice naming the two stickers of one edge in both orders. A flipped piece needs a different target.",
    "",
    jp + "bld",
  ),
  step(
    "Trace cycles",
    "Memorize pairs of target letters.",
    "Start with the up sticker of the upper right edge (UR). Find where its colors belong. Record the destination sticker letter, then trace the piece currently sitting there. Stop on returning to the buffer.\nIf pieces remain, pick an unsolved sticker to open a new cycle and record it again when the cycle closes. Make each letter pair a vivid image. Repeat for corners starting at LBU.",
    "",
    jp + "bld",
  ),
  step(
    "Edge swaps",
    "Move a target to UL and undo the setup.",
    "Practice sighted. Bring the target sticker to the up sticker of the upper left edge without disturbing UR or the two upper right corners. Use L, D and appropriate wide moves. Do this T permutation and exactly reverse the setup. Repeat in memo order.",
    tperm,
    jp + "bld",
  ),
  step(
    "Parity",
    "Count targets before the corner swaps.",
    "If the edge target count is odd, the corner count must be odd too. Check both counts. Use the parity sequence between edges and corners. Even counts skip this step.",
    "R U' R' U' R U R D R' U' R D' R' U2 R' U'",
    jp + "bld",
  ),
  step(
    "Corner swaps",
    "Transfer each target to DFR.",
    "Keep the buffer at the left sticker of the upper back left corner. Move the target sticker to the down side of the lower front right corner using R, F or D turns. Execute the swap and undo the setup.\nPractice each setup sighted. Then memorize a scramble, cover your eyes, execute edges, parity if needed and corners, and check your result.",
    "R U' R' U' R U R' F' R U R' U' R' F R",
    jp + "bld",
  ),
];
const two = [
  step(
    "First layer",
    "Match the side colors of all four corners.",
    "Choose a white corner for the bottom. Find a second white corner sharing a side color. Hold the empty destination at front right. Place the new corner directly above it and repeat the sequence until white faces down.\nDo the same for the remaining two corners. Check that each bottom row shows a single color.",
    trigger,
    jp + "2x2",
  ),
  {
    ...beginner[5],
    link: jp + "2x2",
    description: "Turn the last four stickers yellow.",
  },
  {
    ...beginner[6],
    link: jp + "2x2",
    text: beginner[6].text.replace("their centers", "the bottom row"),
  },
];
function large(n, yau) {
  const width = n - 2,
    ref = jp + (n === 4 ? "4x4" : "5x5");
  const steps = [
    step(
      "First center",
      "Build a " + width + "×" + width + " white square.",
      "Find the white center pieces, away from the outer edges. " +
        (n % 2
          ? "Build around the fixed white center."
          : "There is no fixed center. Choose any face to start.") +
        " Make a row of " +
        width +
        " pieces. Store it on the left of the front face. Form another row on top, insert it beside the first, then restore the displaced slice. Repeat until full.",
      "",
      ref,
    ),
    step(
      "Opposite center",
      "Make yellow opposite white.",
      "Hold white underneath. Make yellow bars on the front. Lift each bar into the top with a wide move, turn the top twice to set it aside, then undo the wide move to restore white. For inner bars, choose a free destination before undoing.",
      "",
      ref,
    ),
    step(
      "Four side centers",
      "Keep the side colors in the correct order.",
      "Hold white left and yellow right. Build one side center from parallel bars. Check the corner colors to place its neighbors. With white up and green front, red belongs on the right.\nFor the last two centers, put a completed bar above its destination, slice it in, move it aside with a half turn and restore the slice.",
      "",
      ref,
    ),
    step(
      "Pair the edges",
      "Combine " + width + " pieces into each edge.",
      "Match two wing pieces by both colors. Line them up on opposite sides of the front, in different rows. Turn an inner slice to join them. Move the pair to the top, substitute an unpaired edge, then undo the slice.\n" +
        (n > 4
          ? "Work from the inner pieces outward, matching wings the same distance from the middle. "
          : "") +
        "For the last two groups, line up matching pieces, slice, flip the front-right edge with R U R′ F R′ F′ R and undo the slice.",
      "",
      ref,
    ),
    step(
      "Last edge and parity",
      "Repair a flipped edge or swapped pair.",
      "Hold a flipped edge at the top front. On 4×4 use Rw U2 x Rw U2 Rw U2 Rw′ U2 Lw U2 Rw′ U2 Rw U2 Rw′ U2 Rw′. Wide turns include two layers and x rotates the whole cube like R. " +
        (n > 4
          ? "On larger puzzles work one wing orbit at a time. Include layers through the affected wing in the wide turn and restore any inner pairs disturbed. Check the linked last-edge demonstration. "
          : "") +
        (n % 2 === 0
          ? "For two swapped edge groups turn the inner right half twice, U2, inner right half twice, Uw2, inner right half twice, Uw2. On 6×6 use three layers for Uw and the two right inner slices together."
          : "On odd cubes the fixed middle edge tells you which way the wings should face."),
      n === 4 ? "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'" : "",
      ref,
    ),
    step(
      "Finish as a 3×3",
      "Treat each center and edge as one piece.",
      "Use only outer turns. Build the white cross, add white corners, insert middle edges and solve the yellow layer. If an impossible last layer appears, check the previous lesson. Switch to the 3×3 beginner course for the individual steps.",
      "",
      book,
    ),
  ];
  if (yau) {
    steps.splice(
      2,
      0,
      step(
        "Three cross edges",
        "Pair three white edges before finishing centers.",
        "Keep white on the left. Pair a white edge in the working slices and store it around white. Add two more in correct relative order, leaving one gap for slice turns. Use that gap as your working space while completing centers.",
        "",
        jp + "4x4/faster",
      ),
    );
    steps.splice(
      4,
      0,
      step(
        "Fourth cross edge",
        "Close the cross and use free slices.",
        "Insert the missing white pair. Turn white to the bottom. Set up the remaining unpaired edges above the bottom layer. Pair three edges at a time by preparing the next matching wing before restoring the slice.",
        "",
        jp + "4x4/faster",
      ),
    );
  }
  return steps;
}
export const events = [
  "Standard",
  "One-handed",
  "Blindfolded",
  "Fewest moves",
  "Multi-blind",
];
// WCA regulation 9b, restricted to the cubic puzzles supported here.
export function eventList(n) {
  if (n === 3) return events;
  if (n === 4 || n === 5) return ["Standard", "Blindfolded"];
  return ["Standard"];
}
export function validPuzzle([n, event]) {
  if (!sizes.includes(n)) return [3, "Standard"];
  return [n, eventList(n).includes(event) ? event : "Standard"];
}
export const sizes = [2, 3, 4, 5, 6, 7];
export const sizeName = (n) => n + "×" + n + " Cube";
export const wiki = "https://www.speedsolving.com/wiki/index.php/";
const more = {
  Roux: [
    [
      "First block",
      "Build a 1×2×3 block on the lower left.",
      "Pair a left edge and corner, join the down-left edge and add the second pair behind it. Leave the middle slice free.",
    ],
    [
      "Second block",
      "Build the matching block on the right.",
      "Use U, R and M to pair the right corners and edges. Keep the left block intact. Plan one pair while inserting the other.",
    ],
    [
      "CMLL",
      "Solve the upper corners independently.",
      "Use the yellow face and corner steps from the beginner method. Ignore the upper edges. For a faster solve, learn one CMLL case for each corner pattern.",
    ],
    [
      "Last six edges",
      "Finish using only M and U.",
      "Orient edges so the up and down colors face up or down. Use M′ U M′ to change four orientations. Place the left and right upper edges, then cycle the last four with M and U2.",
      "M' U M'",
    ],
  ],
  ZZ: [
    [
      "EOLine",
      "Orient all edges and place DF and DB.",
      "An edge is oriented if it can reach home using only L, R, U and D. Count bad edges in inspection. Bring four to F or B and make a quarter turn to flip their orientation. Repeat and place the down-front and down-back edges.",
    ],
    [
      "Left and right blocks",
      "Complete both sides of the line.",
      "Use L, U and R to place the down-left and down-right edges and insert corner-edge pairs. Keep the line intact.",
    ],
  ],
  Petrus: [
    [
      "Small block",
      "Connect one corner and its three edges.",
      "Build a square with one corner, two edges and a center. Attach the third edge so the piece group forms a 2×2×2 block.",
    ],
    [
      "Expand the block",
      "Extend to 2×2×3.",
      "Add a corner with two edges beside the small block. Hold the result at the lower back to leave two free faces.",
    ],
    [
      "Edge orientation",
      "Fix the seven remaining edges.",
      "Check which edges can be solved using the two free faces. Bad edges come in pairs. Use a short setup to bring two together, flip them, then restore the block.",
    ],
    [
      "Finish F2L",
      "Build the two remaining pairs.",
      "Use the two free faces to join a corner with its edge. Insert both pairs while preserving orientation.",
    ],
  ],
  "Fewest moves": [
    [
      "Find a short start",
      "Compare several opening blocks.",
      "Write down the scramble and its inverse. Try a cross and a 2×2×2 block from several orientations. Keep the shortest promising starts.",
    ],
    [
      "Test continuations",
      "Look for cancellations at the joins.",
      "Extend a block or orient edges. Write each partial solution, merging adjacent turns on the same face. Compare the total length before choosing a route.",
    ],
    [
      "Verify the solution",
      "Replay every move from the original scramble.",
      "If you worked on the inverse scramble, reverse and invert those moves at the end of the forward solution. Count half turns as one move. Replay twice from scratch.",
    ],
  ],
};
const variants = {
  "Beginner CFOP": [cross, pairs, ...sets.slice(0, 2)],
  "Beginner Roux": more.Roux.map((a) => step(...a, "", wiki + "Roux")),
  "Beginner Petrus": [
    ...more.Petrus.map((a) => step(...a, "", wiki + "Petrus")),
    ...beginner.slice(5),
  ],
  CFCE: [
    cross,
    pairs,
    step(
      "CLL",
      "Solve the four corners before the edges.",
      "Recognize the orientation case first. Match the side colors to decide which corners must trade places. As a starter, orient the corners with Sune, then permute with T or Y. Leave all four top edges for the next step.",
      sune,
      wiki + "CFCE",
    ),
    step(
      "ELL",
      "Orient and position the four edges.",
      "Check the edge stickers on top. Learn one case at a time from the ELL reference. For already oriented edges use Ua, Ub, H or Z. Adjust the top face after the last cycle.",
      "",
      wiki + "ELL",
      edges,
    ),
  ],
  Keyhole: [
    cross,
    step(
      "Leave one corner free",
      "Solve just three bottom corners.",
      "Work with the white cross down. Use the four-turn sequence to insert three white corners, leaving the final slot open. The empty corner acts as your working space.",
      trigger,
      wiki + "Keyhole",
    ),
    step(
      "Keyhole edges",
      "Insert middle edges over the open slot.",
      "Find a middle-layer edge in the top. Put its destination at front right, then turn D to place the open corner directly underneath. Use R U R′ or R U′ R′ to insert from above. Undo the D setup. Repeat for three edges.",
      "R U R'",
      wiki + "Keyhole",
      [],
      "R U' R'",
    ),
    pairs,
    ...sets.slice(0, 2),
  ],
  "Corners First": [
    ...two,
    step(
      "Fill the side edges",
      "Preserve your solved corners.",
      "Turn the cube so the completed corner layers sit on the left and right. Use a middle slice as temporary storage. Practice inserting edges while restoring the corners. Leave one edge as a working slot until both sides are nearly complete.",
      "",
      wiki + "Corners_First",
    ),
    step(
      "Finish the middle",
      "Cycle the last edges into place.",
      "Align the centers. Use a slice move, a setup on the top, the inverse slice move and the inverse setup to cycle pieces. Check your corner positions after every sequence.",
      "",
      wiki + "Corners_First",
    ),
  ],
  "3-Style": [
    ...bld.slice(0, 2),
    step(
      "Three-cycles",
      "Pair two targets with your buffer.",
      "Follow a buffer sticker through two targets and back. Find a move that interchanges the two target positions on a single layer. Bring the buffer into one of those positions without moving the other. Practice with corners first.",
      "",
      jp + "bld/faster",
    ),
    step(
      "Commutators",
      "Build a reversible sequence for each pair.",
      "Call your insertion A and your interchange B. Try A B A′ B′. To reverse an algorithm, reverse the move order and invert each move. Check which direction the three stickers cycle, then try the reverse. Undo any setup after the cycle.",
      "",
      jp + "bld/faster",
    ),
    step(
      "Full memo",
      "Execute pairs in order.",
      "Group each piece type into consecutive target pairs. Execute one three-cycle per pair, starting and ending at the buffer. Handle an odd leftover edge and corner together with a parity swap. Rehearse sighted until the affected stickers are predictable.",
      "",
      jp + "bld/faster",
    ),
  ],
  "M2/R2": [
    ...bld.slice(0, 2),
    step(
      "M2 edges",
      "Use the DF buffer and UB target.",
      "Retrace edges starting at DF instead of UR. Bring the destination sticker to UB, perform M2, and undo the setup. A second M2 restores the center positions. Use the linked guide for special slice targets on even shots.",
      "M2",
      jp + "bld/faster",
    ),
    step(
      "R2 corners",
      "Switch to a right-layer buffer.",
      "Use DFR as the corner buffer and UBR as the target. Set up each non-right-layer sticker, turn R2, and undo. Work through the special right-layer targets and parity using the reference before combining edges and corners.",
      "R2",
      wiki + "M2/R2",
    ),
  ],
};
export const guided = (name) => Object.hasOwn(variants, name);
export const directory =
  "Ortega/Mcetsu|Corners First|Less is More|The Ideal Solution|Edges First|8355|Edge Supertwist Method|Beginner CFOP|Beginner Roux|Beginner Petrus|Pogobat Beginner Method|Keyhole|XG|Samsara Method|Lazy CFOP|335|CB|CFCE|Waterman|Snyder Method 2|Tripod|Heise|L2L|Solaris|Nautilus|Polaris|Hahn|Pizel method|CEOR|LEOR|SSC|M-CELL|Hexagonal Francisco|Quadrangular Francisco|2GR|42|Zipper|Ribbon|Sledgehog|LMCF|WaterRoux|R3T|Tudor|Russo|Square-101|Mehta|SSRC|APB|Squall|TruSRU|Farz|Peridot|Epidote|Iacob|Hall|ECBL|Quipper|Petrus-T|TN|Columns First Methods|Snyder|Briggs2|FreeFOP|ZB|ZBLL|MGLS|VH|ZZ-WV|3OP|M2/R2|TuRBo|BH|ZBLD|3-Style".split(
    "|",
  );
export function methods(n, event) {
  if (event.includes("lind"))
    return n === 3 ? ["Old Pochmann", "M2/R2", "3-Style"] : ["Old Pochmann"];
  if (event === "Fewest moves") return ["Fewest moves", "Petrus", "Heise"];
  return n === 3
    ? ["Beginner Method", "CFOP", "Roux", "ZZ", "Petrus"]
    : n === 2
      ? ["Beginner Method", "Ortega", "CLL"]
      : ["Reduction", "Yau"];
}
export function course(n, event, m) {
  let rows;
  if (m === "Beginner Method") rows = n === 2 ? two : beginner;
  else if (m === "CFOP") rows = [cross, pairs, ...sets];
  else if (m === "Old Pochmann") rows = bld;
  else if (guided(m)) rows = variants[m];
  else if (m === "Ortega" || m === "CLL")
    rows = [
      m === "CLL"
        ? two[0]
        : step(
            "First face",
            "Make a solid face in as few moves as possible.",
            "Choose the color with the most stickers already together. Insert remaining corners using R and U. Ignore the side colors. Hold the completed face underneath.",
            "",
            jp + "2x2/faster",
          ),
      ...(m === "CLL"
        ? [
            step(
              "CLL",
              "Solve the last layer in one algorithm.",
              "Identify the top orientation, then compare side stickers to distinguish permutations. Learn the seven orientation families from the linked case sheet. Drill one family per session.",
              "",
              jp + "algs/2x2cll",
            ),
          ]
        : [
            two[1],
            step(
              "PBL",
              "Permute both layers together.",
              "Look at the side stickers on both layers. A matching pair is a bar. Identify if each layer has one bar, four or none. Align the bars as shown in the linked five-case sheet and execute the matching algorithm.",
              "",
              jp + "algs/2x2pbl",
            ),
          ]),
    ];
  else if (m === "Reduction" || m === "Yau") rows = large(n, m === "Yau");
  else if (more[m])
    rows = [
      ...more[m].map(([title, description, text, alg]) =>
        step(title, description, text, alg, wiki + m),
      ),
      ...(["ZZ", "Petrus"].includes(m) ? sets.slice(0, 2) : []),
    ];
  else {
    const link = wiki + "Special:Search?search=" + encodeURIComponent(m);
    rows = [
      step(
        "Study " + m,
        "Read the method reference and map its stages.",
        "Use the linked speedsolving reference to identify the first goal, what must be preserved and how the last pieces are solved. To track each stage, choose Change method, then Add method. Use a unique variant name and enter a step on each line.",
        "",
        link,
      ),
      step(
        "Guided solve",
        "Practice one stage at a time.",
        "Follow the reference with a scrambled cube. Pause after each stage to check every piece before moving on. Repeat the most difficult stage from the same scramble.",
        "",
        link,
      ),
      step(
        "Independent solve",
        "Complete a solve without the guide.",
        "Time three attempts. Note where you stopped to recall a move. Practice that transition slowly and repeat the same scramble before trying a new one.",
        "",
        link,
      ),
    ];
  }
  if (event === "Blindfolded" && n !== 3 && m === "Old Pochmann")
    rows =
      n === 2
        ? bld.filter((_, i) => ![2, 3].includes(i))
        : [
            ...bld.slice(0, 2),
            step(
              "Centers and wings",
              "Trace each orbit separately.",
              "Memo centers, wings and corners separately. Use commutators to cycle three targets of the same type. For 5×5 also trace the middle edges and separate the two center orbits. For 6×6 and 7×7 use separate memo locations for each center and wing orbit. Practice one orbit per scramble before combining them. Use the big blind reference for setups and parity.",
              "",
              wiki + "Special:Search?search=big+blindfolded",
            ),
            ...bld.slice(4),
          ];
  if (event === "Multi-blind")
    rows = [
      ...rows,
      step(
        "Multi-blind recall",
        "Assign each cube a different location.",
        "Trace each cube in a consistent orientation. Store letter pairs as images in a different room for every cube. Revisit the rooms before covering your eyes and execute in memorized order.",
        "",
        jp + "bld",
      ),
    ];
  return event === "One-handed" ? [...oh, ...rows] : rows;
}
