# Lisha Agrovet design system

Colour, type, logo and the light and dark theme, built from the logo and the painted shopfront in Tala. Buttons, forms, cards and the rest come later, one pull request at a time.

## See it

Run `npm run dev` and open `/design-system/`. The page reads the real files, so it is always up to date. It is not part of the built site.

## Where things are

| Path | What it is |
|---|---|
| `src/styles/tokens.css` | Every colour and text size, for light and dark. Change one here and it changes everywhere |
| `src/styles/type.css` | The text styles |
| `src/styles/theme-switch.css` | The switch and the water rings |
| `src/styles/design-system.css` | The one file to import. It loads the others |
| `src/components/ui/` | `Logo`, `ThemeSwitch` and `revealTheme` |
| `public/brand/` | The logo files the site uses, and the cow from the logo |
| `design-system/logo/` | Every other logo version: one colour, square, app icon, full |

## Colour

Pick a colour by its job, never by how it looks. Write `var(--ds-text)`, not a hex value.

| What it is for | Token |
|---|---|
| The page | `--ds-ground` |
| A box or a field | `--ds-surface` |
| A wide section, the admin background | `--ds-quiet` |
| Hover, a small panel | `--ds-sunken` |
| Words, and less important words | `--ds-text`, `--ds-text-muted` |
| A link | `--ds-link` |
| A divider, and the edge of a field | `--ds-line`, `--ds-line-control` |
| The main button | `--ds-action` with `--ds-on-action` on it |
| A result or a warning | `--ds-success-bg` with `--ds-success-text`, and the same for `warning`, `danger`, `info`, `neutral` |

Orange, maize and leaf go behind dark green words. They are never words on white, because they are too pale to read. A test fails if a colour change makes text hard to read.

## Type

| Font | Use it for | Weight |
|---|---|---|
| Montserrat | Headings, product names, prices, buttons, labels | Extra bold for big headings, semi-bold for smaller titles, bold for prices and buttons, regular for category chips |
| IBM Plex Sans | Paragraphs, fields, tables, links | Regular, bold for links |

Cinzel is only inside the logo. Never type with it.

## Logo

```jsx
<Logo on="white" height={56} />
```

`on` is the colour behind it: `white`, `green` or `orange`. Do not recolour it, stretch it or put it on a photo.

## Theme switch

```jsx
<ThemeSwitch dark={theme === 'dark'} onChange={toggleTheme} />
```

For a switch that looks different, keep your own button and wrap the change:

```jsx
onClick={(event) => revealTheme(toggleTheme, event.currentTarget)}
```

`revealTheme` takes a picture of the page before and after the change, then uncovers the new one in a growing circle. As the circle reaches each thing on the page, it gives it a small push. Older browsers, and phones set to reduce motion, change at once.

## Bringing new work up to date

Every page already takes its colours, fonts and logo from here. If you started something before this was merged, bring `main` into your branch, then run:

```bash
npm run adapt:colours
```

It swaps the raw colours in your CSS for tokens. Read the changes with `git diff` before you commit: it picks by how light a colour is and what it is used for, so now and then it needs a correction. It lists what it left alone. Shadows and overlays on photos are fine as they are.

`npm run check:colours` tells you if a change adds a raw colour.

mutisokelv.com
