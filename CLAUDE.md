# CLAUDE.md

## House style (fixed)

QR Code Hub has a settled look: a risograph print-shop proof sheet. Warm paper, black ink, fluorescent pink and riso blue, misregistered layers, halftone dots and crop marks. Keep it on every page, new or changed. The aesthetics guidance below applies *within* this style (layout, motion, texture, composition). It does not reopen the palette or the fonts.

**Colours:** use only the CSS variables in `src/app/globals.css`, or their Tailwind utilities (`bg-paper`, `text-ink`, `border-pink`…). Don't add new hex values or Tailwind's default colours (`gray-*`, `indigo-*`…).

| Variable | Value | Use |
|---|---|---|
| `--paper` | `#f3eee4` | page background |
| `--paper-deep` | `#e9e1d2` | sunken panels, hover fills |
| `--ink` | `#171512` | text, rules, primary buttons |
| `--ink-soft` | `#4a463f` | secondary text |
| `--pink` | `#ff3fa4` | main accent, misregistration shadow, chart fill |
| `--blue` | `#0b6bd3` | second accent, links, chart bars |
| `--yellow` | `#ffdf3d` | highlights, active nav, tags |
| `--red` | `#c8102e` | errors and destructive actions only |
| `--green` | `#127a3a` | success states only |

For tints, use `color-mix()` on these variables, not new colours.

**Fonts:** only the two in `src/lib/fonts.ts`:
- **Archivo** (`font-sans`, `--font-archivo`), with its width axis (`font-stretch`): display type and headlines, often expanded and uppercase via `.display`.
- **Martian Mono** (`font-mono`, `--font-martian`): labels, data, buttons, small print, via `.mono` and `.label`.

**Components:** reuse the shared classes in the `@layer components` block of `globals.css` before writing one-off styles: `.sheet`, `.proof`, `.crop`, `.btn` (`.btn-ink`, `.btn-paper`, `.btn-danger`, `.btn-sm`), `.field`, `.label`, `.tag`, `.display`, `.mono`, `.misreg`, `.misreg-blue`, `.halftone-pink`, `.halftone-ink`, `.fade-radial`, `.reveal`, `.loading-bar`, `.skeleton`. Add new shared classes to that layer, so Tailwind utilities can still override them. Wrappers that use negative z-index layers need `isolate`.

## Frontend aesthetics

<frontend_aesthetics>
You tend to converge toward generic, "on distribution" outputs. In frontend design, this creates what users call the "AI slop" aesthetic. Avoid this: make creative, distinctive frontends that surprise and delight. Focus on:

Typography: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics.

Color & Theme: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes. Draw from IDE themes and cultural aesthetics for inspiration.

Motion: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions.

Backgrounds: Create atmosphere and depth rather than defaulting to solid colors. Layer CSS gradients, use geometric patterns, or add contextual effects that match the overall aesthetic.

Avoid generic AI-generated aesthetics:
- Overused font families (Inter, Roboto, Arial, system fonts)
- Clichéd color schemes (particularly purple gradients on white backgrounds)
- Predictable layouts and component patterns
- Cookie-cutter design that lacks context-specific character

Interpret creatively and make unexpected choices that feel genuinely designed for the context. Vary between light and dark themes, different fonts, different aesthetics. You still tend to converge on common choices (Space Grotesk, for example) across generations. Avoid this: it is critical that you think outside the box!
</frontend_aesthetics>
