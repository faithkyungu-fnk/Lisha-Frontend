import { flushSync } from 'react-dom'

// Changes the theme like a drop falling into water. The new theme spreads out
// from the pressed button, and everything it passes is pushed and settles.
// change: the function that switches the theme.
// Older browsers, and people who ask for less motion, get the change at once.

const SPREAD_TIME = 1000
const SETTLE_TIME = 800
const PUSH = 14 // pixels, for things next to the button
// Quick at the start, slow at the end: distance = 1 - (1 - time)²
const EASE = 'cubic-bezier(0.333, 0.667, 0.667, 1)'

const FLOATING = 'h1, h2, h3, h4, p, img, svg, button, a, li, label, input, td'

export function revealTheme(change, button) {
  const lessMotion = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)'
  ).matches

  if (!button || lessMotion || !document.startViewTransition) {
    change()
    return
  }

  const box = button.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  // Far enough to reach the corner of the screen that is furthest away.
  const reach = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const page = document.documentElement
  page.classList.add('ds-revealing')

  // flushSync makes React finish the change before the browser takes its picture.
  const transition = document.startViewTransition(() => flushSync(change))

  transition.ready
    .then(() => {
      page.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${reach}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: SPREAD_TIME,
          easing: EASE,
          pseudoElement: '::view-transition-new(root)',
        }
      )
      drawRings(x, y, reach)
      pushThings(x, y, reach, button)
    })
    // The browser skips the animation when the tab is hidden. The theme still changes.
    .catch(() => {})

  transition.finished.finally(() => page.classList.remove('ds-revealing'))
}

function drawRings(x, y, reach) {
  const rings = document.createElement('div')
  rings.className = 'ds-rings'
  rings.style.cssText = `left: ${x - reach}px; top: ${y - reach}px; width: ${reach * 2}px; height: ${reach * 2}px`
  document.body.append(rings)

  rings.animate(
    [
      { transform: 'scale(0)', opacity: 1 },
      { opacity: 1, offset: 0.6 },
      { transform: 'scale(1)', opacity: 0 },
    ],
    { duration: SPREAD_TIME, easing: EASE, fill: 'forwards' }
  ).onfinish = () => rings.remove()
}

function pushThings(x, y, reach, button) {
  // Measure everything first, then move. Mixing the two is slow on phones.
  const things = [...document.body.querySelectorAll(FLOATING)]
    .filter(
      (thing) =>
        !button.contains(thing) && !thing.parentElement.closest(FLOATING)
    )
    .map((thing) => ({ thing, box: thing.getBoundingClientRect() }))
    .filter(
      ({ box }) => box.width && box.bottom > 0 && box.top < window.innerHeight
    )

  things.forEach(({ thing, box }) => {
    const right = box.left + box.width / 2 - x
    const down = box.top + box.height / 2 - y
    const distance = Math.hypot(right, down) || 1
    const travelled = Math.min(distance / reach, 1)
    // Waves get smaller as they travel.
    const push = PUSH * (1 - travelled * 0.5)
    const move = (amount) =>
      `${(right / distance) * push * amount}px ${(down / distance) * push * amount}px`

    thing.animate(
      { translate: ['0 0', move(1), move(-0.5), move(0.2), '0 0'] },
      {
        // The moment the wave arrives here: EASE, solved for time.
        delay: SPREAD_TIME * (1 - Math.sqrt(1 - travelled)),
        duration: SETTLE_TIME,
        easing: 'ease-in-out',
      }
    )
  })
}
