GATE: OPEN 31 (rounds used up)

# CubeCamp design and verification

The front-end template checks a promotional website. CubeCamp opens directly on a usable course. The layout intentionally keeps the lesson list and progress in view, with no sales or closing sections. The link checks look for anchors in a single document. All five hash routes were exercised in Chrome. No findings were waived.

## Design

Software training app. The original centered software presentation, pastel palette, Funnel type and scrolling divider were adapted to a responsive app workspace. The rendered cube, blue grid and blue logo echo the physical puzzle. Manrope and DM Sans distinguish course titles and controls. A brief entrance gives way to a static study view. Direct coaching uses familiar cubing notation. The owner selected the name CubeCamp. The supplied mark is credited in names.json. No domain was purchased. The local practice profile needs no contact form or external service.

The six original cube renders and the blue SVG adaptation of the supplied logo are included. Course times are estimates. The stores supply product photos, prices and stock. A size-matched illustration replaces an unavailable product photo. No client assets are required.

## Verification

The production build, five unit tests and Chrome interaction suite passed. Viewports covered 1440, 1024, 820, 768, 390 and 320 pixels. Camera tests used synthetic video, including a known scramble. Physical hardware and uncontrolled lighting have not been tested.

Performance checks had zero failures and four warnings. The logo and cube have CSS sizing instead of explicit image attributes and the cube render has more pixels than the displayed size at both widths. Layout shift was zero. Static copy lint reported no failures or warnings on the app shell. Rendered UI text was reviewed separately.

## Open layout checks

- **hero-fill** at 1440 and 390 px. the next section shows on the first screen: it starts at 182px on a 900px screen (the hero ends at 182px)
- **flush** at 1440 and 390 px. its first line sits 0px under the top edge of section.hero, where the ground changes
- **no-visual** at 1440 px. no picture, effect or mock in this section; a feature section needs a visual
- **cta** at 1440 and 390 px. the hero has no button (the nav's does not count)
- **cta** at 1440 px. the last section before the footer ends with no button
- **copy-headline** at 1440 px. "Learning hub" does not name what is sold (cube training, cube, training, from flags)
- **heading-scale** at 1440 and 390 px. an h2 at 52px, as large as the h1 (34px) or larger
- **tilt** at 1440 and 390 px. rotated -7.0°
- **links** at 1440 px. "CubeCamp" goes to #learn, which is not on this page
- **links** at 1440 px. "Learn" goes to #learn, which is not on this page
- **links** at 1440 px. "Algorithms" goes to #algorithms, which is not on this page
- **links** at 1440 px. "Timer" goes to #timer, which is not on this page
- **links** at 1440 px. "Solver" goes to #solver, which is not on this page
- **links** at 1440 px. "Shop" goes to #shop, which is not on this page
- **hero-enter** at 1440 px. the hero does not enter on load: no head line setting html.m-enter (motion.md, The hero's entrance)
- **moment-none** at 1440 px. a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
- **hero-screen** at 1440 px. the hero ends at 182px on a 900px screen, 718px above the fold: it ends at the fold, 1px either way (SR-1)
- **hero-screen** at 1440 px. 718px of the next section shows on the first screen (from 182px on a 900px screen): nothing below the hero shows at load (SR-1)
- **section-height** at 1440 px. the section is 286px tall (0.3 screens), 614px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- **one-section** at 1440 px. the screen at scroll 0px (stride 0) shows 286px of section 2 and the heading of section 1 whole and the content of 3 sections, over 24px each beside section 3: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- **one-heading** at 1440 px. headings of two sections show whole on one screen at 6 of 14 scroll positions (42.9%; at scroll 0, 50, 100, 150px), here with "Beginner Method": at most 3% on a desktop (SR-5)
- **container-edges** at 1440 px. the nav's content runs 150px from the left and 150px from the right: the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** at 1440 px. the content of section 1 runs 150px from the left and 150px from the right (read from its outermost blocks: no .wrap): the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (and 2 more like it: "8 steps 45 min est.Begin", "Learning path1The white ") (SR-6)
- **container-edges** at 1440 px. a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
- **container-edges** at 1440 px. 2 text blocks start on a left line at x 194, 44px from the container's left: text starts on the container's left, or on one split line (x 635, 732, 829) (also "Learn to solve your first cube, ") (SR-6)
- **container-edges** at 1440 px. a box over half the container wide runs 202-895px, not on the container's lines at 150-1290px (SR-6)
- **container-edges** at 1440 px. a box over half the container wide runs 202-895px, not on the container's lines at 150-1290px (and 6 more like it: "White cornersComplete th", "The middle layerPlace th", "The yellow crossTurn the") (SR-6)
- **edge-left** at 1440 and 390 px. starts at x 194; the lines are 150 and the column starts
- **edge-left** at 1440 and 390 px. starts at x 194; the lines are 150 and the column starts
- **screen-short** at 1440 and 390 px. 286px tall; one screen under the nav is 900px
- **hero-fold** at 1440 and 390 px. starts at y 182, not under the nav
