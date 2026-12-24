// Swaps raw colours in the site's CSS for the matching design system colour.
// It looks at what the colour is used for (background, words or line) and picks
// the token with that job. Anything it is not sure about, it leaves alone.
//
//   npm run adapt:colours        change the files
//   npm run adapt:colours -- --list   only list what is left
//
// Safe to run again at any time: colours that are already tokens are skipped.
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import postcss from 'postcss'

const listOnly = process.argv.includes('--list')
const token = (name) => `var(--ds-${name})`
const RAW = /#[0-9a-f]{3,8}\b|(?<![\w-])white\b/gi

function readColour(raw) {
  let hex = raw.toLowerCase() === 'white' ? 'ffffff' : raw.slice(1)
  if (hex.length === 3) hex = [...hex].map((digit) => digit + digit).join('')
  if (hex.length !== 6) return null

  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const range = max - min
  const light = (max + min) / 2
  let hue = 0
  if (range) {
    if (max === r) hue = ((g - b) / range) % 6
    else if (max === g) hue = (b - r) / range + 2
    else hue = (r - g) / range + 4
  }
  hue = (hue * 60 + 360) % 360
  const strength = range ? range / (1 - Math.abs(2 * light - 1)) : 0
  return { light: light * 100, strength: strength * 100, family: family(hue, strength) }
}

function family(hue, strength) {
  if (strength < 0.03) return 'grey'
  if (hue < 20 || hue >= 330) return 'red'
  if (hue < 65) return 'yellow'
  if (hue < 190) return 'green'
  return 'blue'
}

function background({ light, strength, family }, { dark, button, hover }) {
  if (dark) {
    if (light < 9) return 'ground'
    if (light < 16) return 'surface'
    if (family === 'yellow') return 'warning-bg'
    if (light < 26) return 'sunken'
    if (family === 'red') return 'tomato'
    return hover ? 'action-hover' : 'action'
  }
  if (family === 'red') return light > 85 ? 'danger-bg' : 'tomato'
  if (family === 'blue') return strength < 20 ? 'neutral-bg' : 'info-bg'
  if (family === 'yellow') {
    if (light >= 97) return 'ground'
    if (strength > 60) return light > 85 ? 'warning-bg' : light > 60 ? 'maize' : 'brand-orange'
  }
  if (light >= 99) return 'surface'
  if (light > 93.5 && !hover) return 'quiet'
  if (light > 75) return 'sunken'
  if (button) return hover ? 'action-hover' : 'action'
  return hover || light < 18 ? 'ink' : 'brand-green'
}

function words({ light, strength, family }, { dark, button }) {
  if (dark) {
    if (family === 'red') return 'danger-text'
    if (family === 'yellow') return 'warning-text'
    if (light > 84) return 'text'
    if (light < 30) return 'on-action'
    return strength > 28 ? 'link' : 'text-muted'
  }
  if (family === 'red') return 'danger-text'
  if (family === 'yellow') return light > 55 ? 'maize' : 'warning-text'
  if (family === 'blue') return light < 20 ? 'text' : strength < 20 ? 'text-muted' : 'info-text'
  if (light > 95) return button ? 'on-action' : 'on-green'
  if (light > 72) return 'on-green-muted'
  if (light < 24) return 'text'
  return strength > 20 ? 'link' : 'text-muted'
}

function line({ light, family }, { dark }) {
  if (family === 'red') return light > 70 ? 'line' : 'danger-text'
  if (family === 'yellow') return light > 70 ? 'line' : 'brand-orange'
  if (dark) return light < 24 ? 'line' : light < 40 ? 'line-control' : 'link'
  if (light > 97) return 'on-green'
  if (light > 78) return 'line'
  return light > 45 ? 'line-control' : 'link'
}

function pick(property, name) {
  if (/shadow/.test(property)) return null
  if (/background|-bg$|-soft$|-surface$/.test(property)) return background
  if (/border|outline/.test(property)) return line
  if (/^(color|fill|stroke|accent-color)$|text|muted|dark|green/.test(property)) return words
  return name.startsWith('--') ? null : words
}

// A line around a filled button takes the colour of the button.
// Words that sit on a fixed colour must not change with the theme.
const ON = {
  'brand-orange': 'on-orange',
  maize: 'ink',
  leaf: 'ink',
  'brand-green': 'on-green',
  ink: 'on-green',
  tomato: 'on-green',
  action: 'on-action',
  'action-hover': 'on-action',
}

const left = []

for (const file of globSync('src/**/*.css')) {
  if (file.startsWith('src/styles/')) continue
  const css = readFileSync(file, 'utf8')
  const tree = postcss.parse(css)

  tree.walkRules((rule) => {
    const context = {
      dark: /data-theme=['"]?dark/.test(rule.selector),
      button: /\b(button|btn)|-(button|btn)\b/.test(rule.selector),
      hover: /:hover|:active/.test(rule.selector),
    }
    let fill = ''

    const swap = (declaration) => {
      const { prop, value } = declaration
      const job = pick(prop, prop)
      const hasPhoto = /url\(|rgba?\(/.test(value)
      if (!job || hasPhoto) return
      declaration.value = value.replace(RAW, (raw) => {
        const colour = readColour(raw)
        if (!colour) return raw
        let name = job(colour, context)
        if (job === background) fill = name
        if (prop === 'color' && ON[fill]) name = ON[fill]
        if (job === line && ON[fill]) name = fill
        return token(name)
      })
    }

    const own = rule.nodes.filter((node) => node.type === 'decl')
    own.filter((d) => /background/.test(d.prop)).forEach(swap)
    own.filter((d) => !/background/.test(d.prop)).forEach(swap)
    own.forEach((d) => {
      if (/#[0-9a-f]{3,8}\b|rgba?\(/i.test(d.value)) {
        left.push(`${file}:${d.source.start.line}  ${rule.selector.split('\n')[0]} { ${d.prop}: ${d.value.replace(/\s+/g, ' ')} }`)
      }
    })
  })

  const result = tree.toString()
  if (!listOnly && result !== css) writeFileSync(file, result)
}

console.log(left.join('\n'))
console.log(`\n${left.length} raw colours left. Shadows and photo overlays are fine as they are.`)
