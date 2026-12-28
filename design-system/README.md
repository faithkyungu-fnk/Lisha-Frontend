# Lisha Agrovet design system

Colour, type, logo, the light and dark theme, and every part a page is made of, built from the logo and from things on the shop's own shelves.

## See it

Run `npm run dev` and open `/design-system/`. The page reads the real files, so it is always up to date. It is not part of the built site.

## Where things are

| Path | What it is |
|---|---|
| `src/styles/tokens.css` | Every colour and text size, for light and dark. Change one here and it changes everywhere |
| `src/styles/type.css` | The text styles |
| `src/styles/theme-switch.css` | The switch and the water rings |
| `src/styles/design-system.css` | The one file to import. It loads the others |
| `src/styles/*.css` | One file for each kind of part, such as `button.css` and `product.css` |
| `src/components/ui/` | The parts themselves, with their tests |
| `public/brand/` | The logo files the site uses, and the drawings from the logo |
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
| Montserrat | Headings, product names, prices, buttons, labels | Extra bold for big headings, semi-bold for smaller titles, medium for everything else: prices, buttons, labels, menu |
| IBM Plex Sans | Paragraphs, fields, tables, links | Regular |

Only titles are bold. A test fails if a style file makes anything else bold.

Cinzel is only inside the logo. Never type with it.

## Logo

```jsx
<Logo on="white" height={56} />
```

`on` is the colour behind it: `white`, `green` or `orange`. Do not recolour it, stretch it or put it on a photo.

## Three things from the shop

| Thing | Its one job | Where you see it |
|---|---|---|
| The ear tag | Tells you something | Price, step number, status, what is chosen |
| The sewn sack | Something to press or open | Button, dialog, card. The seam runs while the page is working |
| The shelf | Holds things | Products, and the drawings on empty and error pages |

Before you add something new, ask which of the three it is. If it is none of them, keep it plain.

## The parts

| Part | Use it for | Main props |
|---|---|---|
| `Button` | Any action. It becomes a link with `to` or `href` | `look` (`main`, `outline`, `ink`, `yellow`, `danger`), `busy`, `full` |
| `Field` | A box to fill in, with its label and message | `label`, `hint`, `error`, `as` (`input`, `select`, `textarea`) |
| `SearchBox` | Search | `label`, `value`, `onChange` |
| `QuantityStepper` | How many to buy | `value`, `onChange`, `min`, `max`, `label` |
| `Choices` | One choice from a short list | `label`, `options`, `chosen`, `onChoose` |
| `ShopToolbar` | Search and categories together | `search`, `onSearch`, `categories`, `chosen`, `onChoose` |
| `ProductCard` | A product. Put the cards in `<ul className="ds-shelf">` | `product`, `askLink`, `added`, `onAdd` |
| `EarTag` | A price or a number | the words |
| `SackCard` | A big link to one part of the shop | `title`, `paint`, `art`, `to`, `linkText` |
| `Steps`, `TickList` | Steps in order, and what is included | `steps`, `items` |
| `StatusBadge` | Any status the backend stores | `status` |
| `Notice` | A result or a warning | `tone` (`success`, `warning`, `danger`, `info`) |
| `SiteMenu`, `CartLink` | The links and the cart, inside a `ds-bar` | `links`, `phoneLinks`, `top`, `count` |
| `Dialog` | A question that must be answered first | `open`, `title`, `onClose`, `actions` |
| `Loading`, `LoadingShelf` | Something is on its way | the words |
| `ShelfMessage` | Nothing here, or something went wrong | `title`, `art`, `problem`, `actions` |

Some are classes only. `ds-bar` is the rounded green bar at the top of every page. `ds-pill` is a white button on it. Put `WhatsAppIcon` beside the word WhatsApp. Every other icon comes from `lucide-react`. `ds-card` is a plain box for an order or a booking. `ds-on-orange` and `ds-on-green` paint a section and keep the keyboard ring easy to see on it. `ds-table` is for the staff and admin pages. Give each `<td>` a `data-label`, which becomes its label on a phone.

### A product

`ProductCard` takes a product just as `productService.js` returns it. Add `askFirst: true` to a product that must not go straight into the cart, such as a medicine.

```jsx
<ul className="ds-shelf">
  {products.map((product) => (
    <li key={product.id}>
      <ProductCard
        product={product}
        askLink="https://wa.me/254704158848"
        added={product.id === justAddedProductId}
        onAdd={handleQuickAdd}
      />
    </li>
  ))}
</ul>
```

Keep a `Notice` that says what was added. Some people will not see the button change.

### A form

```jsx
<Field label="Phone number" type="tel" value={phone} onChange={changePhone} error={phoneError} />
<Button type="submit" busy={sending}>{sending ? 'Sending' : 'Send'}</Button>
```

A button does not send a form unless you add `type="submit"`.

### A new status

Add it to `statuses.js` with the words people should read. One that is missing shows its stored value in grey.

## Movement

Three things move: the seam runs, the tag swings and a product hops when it is added. The rest stays still. Phones set to reduce motion get none of it, and the words still say what is happening.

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
