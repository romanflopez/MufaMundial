# Design System Strategy: High-Octane Digital "Termo"

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Stadium Casino."** 

This is not a polite interface; it is a digital "barra brava" megaphone fused with the dopamine-fueled intensity of a high-stakes Las Vegas sportsbook. We are breaking the "template" look by rejecting traditional whitespace in favor of **Aggressive Density**. The layout should feel like a crowded football terrace—vibrant, chaotic, and high-pressure. We achieve this through intentional asymmetry, massive typography that "breaks" container boundaries, and a layering strategy that feels like stacked neon signs in a dark alley.

## 2. Colors & Surface Architecture
The palette is built on a foundation of absolute darkness to make the neon "vibrate" against the retina.

*   **The "No-Line" Rule:** Standard 1px borders are strictly prohibited for sectioning. We define boundaries through high-contrast background shifts. Use `surface-container-low` (#131313) against `surface` (#0e0e0e) to create structural blocks. If you need to separate content, use a 4px "Neon Stroke" of `primary` or `tertiary` tokens rather than a thin grey line.
*   **Surface Hierarchy:** 
    *   **Base:** `surface-container-lowest` (#000000) for the deep background.
    *   **Cards/Modules:** `surface-container` (#191919) to create a "lifted" interactive area.
    *   **Active States:** `surface-bright` (#2c2c2c) for hovered or pressed states.
*   **The "Glass & Glow" Rule:** Floating elements (like "Vuvuzela" alerts) must use `surface-variant` at 60% opacity with a `backdrop-filter: blur(20px)`. This creates a "smoky casino" depth.
*   **Signature Textures:** Apply a linear gradient from `primary` (#9fff88) to `primary-container` (#00fd00) at a 135-degree angle for all main CTA buttons. This creates a "liquid neon" effect that flat colors cannot replicate.

## 3. Typography: The Heavyweight Editorial
Typography is used as a graphic element, not just for legibility.

*   **Display & Headlines (Space Grotesk):** These are your "shouting" fonts. Use `display-lg` for scores and "Mufa" ratings. These should be set with tight letter-spacing (-0.05em) to feel compressed and urgent.
*   **Body & Titles (Manrope):** Manrope provides the functional "fine print" of the betting or banter world. It balances the aggression of the headlines with high-end readability.
*   **The Tonal Scale:** Use `headline-lg` in `tertiary` (#ff725e) for warnings or "Enemy" stats, and `primary` (#9fff88) for "Safe/Blessed" stats. Large numbers should always use `display-lg` with a "Neon Shadow" (a 0px blur drop-shadow using the same color as the text).

## 4. Elevation & Depth: Tonal Brutalism
Forget soft shadows; we are using **Hard-Edged 3D Depth**.

*   **The Layering Principle:** Instead of standard shadows, use "Step Layering." A `surface-container-highest` card sitting on a `surface` background provides all the hierarchy needed.
*   **Ambient Shadows:** When a "floating" look is mandatory, use a "Neon Underglow." Set the shadow blur to 40px, opacity to 15%, and use the `secondary` (#2dbcfe) or `primary` (#9fff88) token as the shadow color. This makes the UI look like it's sitting on a light-up casino floor.
*   **The "Ghost Border" Fallback:** If a container needs a frame, use `outline-variant` (#484848) at 10% opacity. It should be felt, not seen.
*   **3D Extrusion:** For primary buttons, use a solid 4px bottom-offset shadow in `on-primary-fixed-variant` to simulate a physical "arcade" button.

## 5. Components

### Buttons (The "Betting" Style)
*   **Primary:** Massive, all-caps text. Background: `primary` gradient. Shape: Sharp 0px corners. Use a "Glitch" hover effect where the background shifts to `secondary`.
*   **Secondary:** Ghost style. No background, but a 2px stroke of `secondary-dim`. 

### Chips (The "Status" Indicators)
*   **Selection Chips:** Use `tertiary-container` (#fe0000) for "High Risk" and `primary-container` (#00fd00) for "Safe." No rounded corners; use a 45-degree "clipped corner" clip-path for a tech-aggressive look.

### Input Fields
*   **Text Inputs:** Pure black background, `outline` bottom border only (2px). When focused, the border flashes `secondary` (#2dbcfe).

### Cards & Lists
*   **The "Anti-Divider" Rule:** Never use a horizontal line to separate list items. Use a 0.6rem (`spacing.3`) vertical gap and alternate the background color between `surface-container` and `surface-container-high`.

### Specialized Components
*   **The Radar Scanner:** A circular component using `secondary` spinning strokes to indicate "Mufa Detection" in progress.
*   **The "Vuvuzela" Alert:** A full-width banner using `tertiary` (#ff725e) with a scrolling marquee text (like a news ticker).

## 6. Do's and Don'ts

### Do:
*   **Embrace the Asymmetry:** If a card is 100% width, let the headline inside it be 110% width, slightly overflowing the edge.
*   **Use Flashing States:** Use CSS animations to make "Critical" numbers pulse between `on-surface` and `tertiary`.
*   **Maximize Contrast:** Text should almost always be `on-background` (#ffffff) against the blackest blacks.

### Don't:
*   **Don't Use Border Radius:** This system is built on "Sharp Grit." Any rounded corner (even 2px) breaks the aggressive Argentinian football aesthetic.
*   **Don't Use Grey Shadows:** Shadows are either neon-colored glows or hard-edged black offsets. Standard "soft grey" shadows will make the app look like a generic SaaS tool.
*   **Don't Center Everything:** Use left-aligned, heavy-weighted layouts to maintain an editorial, "newspaper-from-the-future" vibe.