---
name: CPSC 440 Atlas
description: A reading atlas for applied statistical methods.
colors:
  paper: "#f8f7f1"
  white: "#fff"
  ink: "#183a37"
  muted: "#50655f"
  accent: "#086f68"
  line: "#ccd6cf"
  wash: "#e8efea"
  alert: "#9a472e"
  action-hover: "#064d48"
  focus: "#b95c34"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Noto Sans SC', 'PingFang SC', sans-serif"
    fontSize: "clamp(36px, 4.4vw, 68px)"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-.025em"
  chapter-display:
    fontSize: "clamp(32px, 4vw, 52px)"
    fontWeight: 600
    lineHeight: 1.35
  headline:
    fontSize: "clamp(26px, 3vw, 38px)"
    lineHeight: 1.35
  lesson-headline:
    fontSize: "30px"
    lineHeight: 1.35
  title:
    fontSize: "23px"
    lineHeight: 1.35
  teaching-title:
    fontSize: "23px"
    lineHeight: 1.5
  identity:
    fontFamily: "AtlasSerif, Georgia, serif"
    fontSize: "25px"
    fontWeight: 600
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Noto Sans SC', 'PingFang SC', sans-serif"
    fontSize: "17px"
    lineHeight: 1.85
  label:
    fontSize: "14px"
  equation:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "18px"
    lineHeight: 2.1
  code:
    fontFamily: "ui-monospace, SFMono-Regular, monospace"
    fontSize: "14px"
    lineHeight: 1.8
rounded:
  equation: "4px"
  control: "5px"
spacing:
  small: "15px"
  medium: "20px"
  paragraph: "22px"
  section: "65px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "9px 20px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
    textColor: "{colors.white}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    rounded: "{rounded.control}"
    padding: "9px 20px"
  search-field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "15px"
    width: "100%"
  reading-navigation:
    textColor: "{colors.accent}"
    typography: "{typography.label}"
  answer-disclosure:
    textColor: "{colors.ink}"
    padding: "20px 0"
  equation-panel:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.ink}"
    typography: "{typography.equation}"
    rounded: "{rounded.equation}"
    padding: "22px 25px"
  readout:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.ink}"
    padding: "18px"
  teaching-scene:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    width: "100%"
---

# Design System: CPSC 440 Atlas

## Overview

**Creative North Star: "The Statistical Reading Atlas"**

The site reads as an open paper field annotated in research-green ink. Broad sections, fine rules and generous reading intervals let explanations and mathematical figures share the page without dashboard framing.

Chinese explanations use the platform sans-serif stack. A locally supplied serif gives the English identity and chapter numbering their book-like character. Labelled teaching diagrams connect observations, calculation steps and conclusions. Interaction advances a reader-controlled explanation or changes statistical inputs to expose their consequences; it does not add decorative movement.

**Key Characteristics:**

- Paper ground, green ink and pale green information surfaces.
- Ruled chapter navigation and continuous reading sections.
- Original SVG figures with labelled axes and visible numerical readouts.
- Step diagrams with accompanying explanations and equations in the reading flow.
- Serif English identity paired with Chinese sans-serif explanations.

## Colors

The palette places dark green text on a light paper ground, with a rust counterpoint for statistical comparisons and errors.

### Primary

- **Research Green** (`accent`): links, primary actions, diagram curves and points, and laboratory section rules.
- **Deep Action Green** (`action-hover`): filled-action hover state.

### Secondary

- **Comparison Rust** (`alert`): alternate plotted series, interval marks and validation errors.
- **Focus Rust** (`focus`): shared keyboard focus outline.

### Neutral

- **Paper** (`paper`): page and sticky header ground.
- **White** (`white`): plotting fields and editable controls.
- **Green Ink** (`ink`): body text, headings and active reading navigation.
- **Muted Ink** (`muted`): captions, source references and supporting text.
- **Fine Rule** (`line`): chapter divisions, table rows and control borders.
- **Green Wash** (`wash`): introductory field, equations, table headings and numerical readouts.

**The Redundant Encoding Rule.** Statistical comparisons pair color with labels, dash patterns or marker shapes.

## Typography

The frontmatter records the actual role sizes; it does not imply a uniform modular scale. The primary Chinese display and lesson headings use the body sans-serif stack. AtlasSerif, with Georgia fallback, is used for the English identity, English chapter subtitles and route numbers. Core equations use locally bundled KaTeX fonts with HTML and MathML; remaining legacy notation uses Georgia and Times New Roman. Code uses the platform monospace stack.

Large page headings establish hierarchy. Lesson titles settle to the repeated lesson-headline role, while smaller subheadings, labels and captions support long-form reading. Article width stops at approximately (75ch), and explanatory paragraphs stop at (72ch). Equations permit horizontal overflow when necessary.

Mobile body text changes to (16px) with line height (1.9). Home display text becomes (40px), lesson titles become (26px), and English hero subtitles become (21px). Teaching-figure titles use a more open line height (1.5) and become (21px) on mobile. Their introductions and captions use (16px); step counters and motion notes use (14px). Chart labels increase in SVG coordinates to preserve their legibility when the figure shrinks; teaching-diagram groups use (25px) in the mobile overview and (21px) in the enlarged view.

**The Bilingual Hierarchy Rule.** Use serif type for the English identity and numbering; preserve the readable sans-serif treatment of Chinese explanations and display headings.

## Layout

The shared wrapper uses `min(1200px, 90vw)`. The home introduction has a two-column (1.1fr / 1fr) composition; the chapter page uses a (260px) reading-navigation column, a flexible article column and a (65px) gap. Navigation remains sticky beneath the header on wide screens.

At (950px) and below, the chapter sidebar becomes (200px) and its column gap becomes (30px). At (700px) and below, the hero and chapter layout become single columns. The sidebar becomes an explicit details disclosure, the header changes from (72px) to (64px), and section spacing tightens. Chapter route descriptions sit beneath their titles.

Laboratory controls use two equal columns; mobile select controls span both columns to accommodate long options. Figures fill their containing width. Teaching figures join the continuous article between fine rules, with space for an introduction, plot, controls, step explanation and equation. Their control rows wrap on narrow screens.

On mobile, a teaching diagram first shows its complete composition at the article width. An optional native disclosure opens a separate enlarged diagram (680px) inside a local horizontal scroll region; changing a walkthrough step updates both views. Wider data tables use their own focusable horizontal scroll regions, and equations can also scroll. The print layout removes navigation, laboratory and walkthrough controls, and duplicate enlarged diagrams while retaining the reading content.

## Elevation & Depth

There are no box shadows. Pale surfaces, white plotting fields and fine dividing rules create depth. The header's sticky position supplies reading continuity without a raised surface.

**The Flat Reading Field Rule.** Separate sections with space, rules and tonal fields rather than adding raised cards.

## Shapes

Containers and figures use straightforward rectangular geometry. Editable controls and buttons have modest rounding; equation and textarea surfaces use the smaller equation radius. Rules are generally (1px), and laboratory headings are introduced by a stronger accent rule (2px). SVG circles, squares, intervals and dashed lines encode mathematical roles. Navigation arrows are authored inline SVG paths.

## Components

### Buttons

Filled green controls use white text, the control radius, an accent border and a minimum height of (44px). Primary hover uses deep action green. Secondary buttons retain transparent backgrounds and green text on hover. Disabled buttons reduce opacity to (.5). Keyboard focus uses a rust outline (3px) offset by (4px).

### Inputs / Fields

Search is a full-width white field with a fine border and the control radius. Laboratory number fields and selectors are white, bordered and at least (44px) tall; textarea fields use the smaller equation radius. Range controls use the research accent and an explicit text label. Mobile selectors occupy a complete row.

### Navigation

The sticky header pairs a serif identity with compact text links. Chapter navigation uses plain links; the current chapter is dark and bold. Route entries are entire linked rows with a serif number, title, description and authored arrow. Hover adds a green wash. Keyboard focus follows the common outline. A skip link appears on focus, and mobile reading navigation is a native disclosure.

### Equations and Readouts

Equations sit on pale green surfaces with serif notation and scrolling overflow. Numerical readouts use the same tonal material with tabular numerals and wrapped prose. They connect the plot to its calculation without introducing a separate card system.

### Statistical Laboratories

Each laboratory is part of the article flow: accent top rule, title, explanation, controls, SVG figure, numerical readout and caption. Plots use white grounds, labelled axes, green primary curves, rust comparisons and patterned alternatives. Readouts announce updates politely. Captions state what the figure represents and which assumptions apply.

### Teaching Figures and Walkthroughs

Teaching figures use a fine rule above and below an explanation and a white, bordered SVG field. Captions distinguish mathematical plots, original examples and conceptual illustrations. Labels, line patterns and numerical annotations carry the meaning alongside color.

Walkthroughs expose one calculation step at a time with a visible step counter, explanatory prose and an equation. The shared filled action advances to the next step; transparent companions go back, start or pause automatic demonstration, and reset to the first step. Previous and next controls are disabled at the respective endpoints. Automatic demonstration starts only on request, advances every (4.2 seconds), and stops at the final step, when the figure leaves view, when the document is hidden, or on page exit. Reduced-motion preference disables automatic demonstration and leaves manual controls available.

Each figure pairs numbered 44px touch targets with labeled buttons. Selecting a target reveals the data, LaTeX substitution and reason directly under the graph. Both plot sizes and the button list share the selection. Step navigation follows the calculation, and the overview can be restored after inspecting a point. The HTML contains the first diagram and a native disclosure with the complete calculation and all point notes. Mobile enlargement uses the “放大图解” disclosure and a keyboard-focusable horizontal region.

### Disclosures and Tables

Answer and complete-step disclosures use native details and summary elements with fine top rules and generous vertical space. Tables use washed header rows and fine row dividers. Wider tables keep overflow within a labelled, keyboard-focusable region using the same local focus treatment as enlarged figures. Neither pattern introduces shadows or ornamental framing.

## Do's and Don'ts

### Do:

- **Do** preserve the paper ground, dark green reading text and fine ruled sections.
- **Do** label statistical axes, inputs and comparisons and retain shape or dash distinctions.
- **Do** keep keyboard focus visible and maintain explicit mobile navigation.
- **Do** use interaction to expose a statistical mechanism and honour reduced-motion preferences.
- **Do** retain complete diagrams and step explanations in HTML and make automatic demonstration an explicit reader action.
- **Do** keep the whole diagram visible by default on mobile and offer enlargement within a local scroll region.

### Don't:

- **Don't** convert continuous lesson content into a grid of raised dashboard cards.
- **Don't** communicate statistical comparisons through color alone.
- **Don't** shrink mobile selectors into narrow columns when their options need a complete row.
- **Don't** replace authored SVG navigation arrows with text glyph icons.

The first teaching section in every chapter is a concrete, original story. One question, a prediction choice and a single control connect a shared-scale diagram to a plain-language observation. The formula is an optional disclosure after the observation. Core static LaTeX is rendered during the build, and formula regions contain their own horizontal overflow on small screens.

## Layout refinement · December 2026

The existing paper, green ink, serif identity and statistical illustrations remain
the starting point. Page and section spacing now follow a 4px rhythm. Chinese
copy uses a locally served Noto Sans SC subset with strict Chinese line breaking,
while the hero and English identity retain their existing contrast.

The homepage keeps its text-and-diagram split. Its specimen-to-inference drawing
has fewer labels and larger text so the same diagram can be read on a phone.
The diagram carries the washed green field, leaving the surrounding page quiet.

Chapter navigation is open in the source HTML and follows the desktop/mobile
breakpoint after enhancement. The disclosure label remains visible, making a
collapsed directory reachable. Resizing across the breakpoint updates it.

Controls use an 8px radius and remain at least 44px tall. No statistical data,
calculations or teaching sequence changed in this pass. Practice-card entrance
effects were removed so long pages remain visually still.

Design workflow adapted from **unslop** by Damir Sokolovsky
([@heydamir](https://x.com/heydamir)), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Original skill](https://heydamir.design/unslop).

### Laboratory and solution refinement

Laboratory controls share ruled groups, 24px spacing and a single-column mobile
layout. Selects use 16px text; action buttons keep 44px targets. Preset and reset
buttons use quiet neutral borders so plots and active choices carry the accent.
Captions use a short left rule to separate interpretation from controls and
numerical readouts. Regression labels increase at narrow widths.

Method-choice experiments use full-width mobile view selectors and separated
figure, metric and derivation groups. Worked solutions put a concise step count
beside the reading-mode switch and previous/next controls below the current
step. Paging focuses the new step heading and brings it into view. Complete
solutions remain available without JavaScript and in print. Chapter anchor
navigation is immediate so long-distance jumps do not animate past lessons.
At 360px and below, solution formula panels use a 14px base size to keep long
expressions within the available reading width.
