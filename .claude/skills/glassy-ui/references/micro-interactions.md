# 30 micro-interactions: the checklist

Source: an Instagram post, "30 professional micro interactions for UI designers" (@gfx.om). Its
rule: **keep interactions subtle, smooth and purposeful.** The post names them; the specs below are
how to build each one in this skill (tokens and easing from `assets/glass.css`, `--ease` =
`cubic-bezier(.22,1,.36,1)`). Use the theme's accent, not the post's violet.

Defaults unless a row says otherwise: 150-250 ms for a direct response to the pointer, 300-450 ms
for something that moves or opens, transform/opacity/filter only, nothing at all under
`prefers-reduced-motion` beyond an instant state change.

## Controls

| # | Interaction | Spec |
|---|---|---|
| 1 | Hover effect | Lift 2-4px, shadow deepens, fill lightens one step; 200 ms. Cards lift 4px (`.glass-card:hover`). |
| 2 | Click animation | Press to `scale(.97)` on `:active`, spring back on release; 120 ms down, 200 ms up. |
| 3 | Toggle switch | Knob slides with a slight overshoot (spring, stiffness ~500, damping ~30); track fades to accent; knob stretches 15% wide mid-travel. 250 ms. |
| 4 | Checkbox | Box fills with accent, tick draws with `stroke-dashoffset` from 100% to 0; 180 ms + 160 ms. |
| 5 | Radio button | Inner dot scales from 0 to 1 with a small overshoot; ring colour fades in; 200 ms. |
| 6 | Dropdown | Chevron rotates 180°; menu is a `.glass-chrome` panel that scales from 0.96 and fades from blur(6px), origin at the trigger; 220 ms. Items stagger 20 ms. |
| 7 | Stepper | The number rolls: old value slides out up/down by direction, new one slides in; buttons press. 200 ms. Hold to repeat after 400 ms. |
| 8 | Slider | Thumb grows 1.15x while dragged; filled track follows without lag; value bubble rises above the thumb from blur. |
| 9 | Progress bar | Fill animates with `scaleX` from the left over 600 ms; the percentage counts up with it (`countUp`). |
| 10 | Loading state | Three dots pulse in sequence (opacity .3 → 1, 120 ms apart), or skeleton cards with a slow sheen; never a spinner on a frosted card. |
| 11 | Button ripple | A soft circle expands from the click point to cover the button and fades (accent at 20%); 450 ms. Subtle on glass: keep it under 25% opacity. |
| 15 | Switch tabs | The active pill slides between tabs (`slidePill`, 450 ms) and the content cross-fades with blur. |
| 25 | Input focus | Border goes to accent, a 3px accent ring at 25% fades in, label floats up and shrinks; 180 ms. |

## Actions and feedback

| # | Interaction | Spec |
|---|---|---|
| 12 | Heart like | Heart pops: `scale(.8)` → `1.2` → `1` over 350 ms, fills red; 5-6 small particles burst out and fade. Unlike: no burst, just unfill. |
| 13 | Share button | Icon nudges up-right 2px on hover; on click a small glass sheet with targets opens from the button (as dropdown). |
| 14 | Bookmark | Outline fills from the top down (clip-path) and settles with a 1px drop; 250 ms. |
| 16 | Toast notification | Rises from the bottom from blur (`toast()`), icon pops in 80 ms later, auto-dismisses after 4 s; Undo when the action can be undone. |
| 17 | Tooltip | Appears after a 300 ms hover delay, fades and rises 4px; disappears instantly on leave. Dark solid pill, small arrow. |
| 18 | Modal popup | Backdrop fades to a blur of the page; dialog scales from 0.96 and fades; focus moves into it; Esc closes in reverse, 200 ms. |
| 19 | Pull to refresh | Arrow rotates with pull distance; past the threshold it snaps into a spinning loop until the data lands, then the list re-enters with a stagger. |
| 20 | Scroll to top | Round button fades and rises in after one screen of scroll; on click, smooth scroll; button sinks out. |
| 27 | FAB action | Plus rotates 45° into a close mark; actions fan out above it with a 30 ms stagger, each from blur. |
| 28 | Like counter | The number rolls to the new value (digits slide up), thumb icon pops 1.15x. |
| 29 | Error state | Field or card shakes horizontally 3 times (±4px, 300 ms in all), border and icon turn red, message slides down from blur. Never shake twice in a row. |
| 30 | Success state | Check draws in a green circle, circle pops 1.1x, label fades in; then it settles quietly. |

## Content

| # | Interaction | Spec |
|---|---|---|
| 21 | Accordion | Chevron rotates; the panel's height animates (use `grid-template-rows: 0fr → 1fr`, not `height`), content fades in 80 ms after it opens. |
| 22 | Expandable text | Clamped text expands the same way as the accordion; "Read more" becomes "Read less"; the fade-out mask at the bottom disappears. |
| 23 | Image zoom | Hover scales the image 1.04 inside its frame (overflow hidden) over 500 ms; click opens it full-screen from its own position (FLIP). |
| 24 | Drag and drop | Picked item lifts (scale 1.03, deeper shadow, slight tilt); drop zone shows a dashed accent border and glows; others slide out of the way; drop settles with a small bounce. |
| 26 | Menu open | Hamburger lines morph into an X; the menu slides in as a glass panel, items stagger in from blur. |

## Rules that keep it "subtle, smooth and purposeful"

- Every interaction answers something the user did. Nothing animates on its own except loading.
- Small things move little: a checkbox doesn't bounce like a modal.
- Pick one easing (`--ease`) and one spring for the whole product; mixed curves feel cheap.
- Feedback within 100 ms of input, even if the result takes longer (show the press, then the load).
- Celebrate rarely: the like burst and success check are the only "delight" moments; errors are
  calm and specific.
