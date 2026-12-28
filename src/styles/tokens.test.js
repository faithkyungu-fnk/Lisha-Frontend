// @vitest-environment node
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Fails if someone changes a colour and text becomes hard to read.
const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const [lightCss, darkCss] = css.split("\n[data-theme='dark'] {")

function readColours(block) {
  return Object.fromEntries(
    [...block.matchAll(/--ds-([\w-]+):\s*(#[0-9a-f]{6});/g)].map((match) => [
      match[1],
      match[2],
    ])
  )
}

const light = readColours(lightCss)
const themes = { light, dark: { ...light, ...readColours(darkCss) } }

function brightness(hex) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(first, second) {
  const [high, low] = [brightness(first), brightness(second)].sort(
    (a, b) => b - a
  )
  return (high + 0.05) / (low + 0.05)
}

const surfaces = ['ground', 'quiet', 'surface', 'sunken']

// [text or line, background, lowest contrast allowed]
const pairs = [
  ...surfaces.flatMap((surface) => [
    ['text', surface, 4.5],
    ['text-muted', surface, 4.5],
    ['link', surface, 4.5],
    ['focus', surface, 3],
  ]),
  ['line-control', 'ground', 3],
  ['line-control', 'surface', 3],
  ['on-action', 'action', 4.5],
  ['on-action', 'action-hover', 4.5],
  ['on-orange', 'brand-orange', 4.5],
  ['on-hero', 'hero', 4.5],
  ['ink', 'maize', 4.5],
  ['ink', 'leaf', 4.5],
  ['ink', 'photo', 4.5],
  ['ink', 'timber', 4.5],
  ['on-green', 'tomato', 4.5],
  ['action', 'hero', 3],
  ['on-green', 'brand-green', 4.5],
  ['on-green-muted', 'brand-green', 4.5],
  ['brand-orange', 'brand-green', 4.5],
  ['danger-text', 'surface', 4.5],
  ['danger-text', 'ground', 4.5],
  ...['success', 'warning', 'danger', 'info', 'neutral'].map((tone) => [
    `${tone}-text`,
    `${tone}-bg`,
    4.5,
  ]),
]

describe.each(Object.entries(themes))('%s theme', (_, colours) => {
  it.each(pairs)('%s on %s has contrast of at least %s', (top, under, least) => {
    expect(contrast(colours[top], colours[under])).toBeGreaterThanOrEqual(least)
  })
})

// Every style file except the tokens and the font files, joined together
const folder = new URL('./', import.meta.url)
const styles = readdirSync(folder)
  .filter((file) => file.endsWith('.css') && !['tokens.css', 'fonts.css'].includes(file))
  .map((file) => readFileSync(new URL(file, folder), 'utf8'))
  .join('\n')

// Every size comes from the type scale, so pages stay in step with each other.
it('uses no one-off font sizes in any style file', () => {
  const oneOffs = [...styles.matchAll(/font(?:-size)?:[^;]*?[\d.]+(?:rem|px)[^;]*;/g)]
  expect(oneOffs.map((match) => match[0])).toEqual([])
})

// Titles take their weight from the title tokens, so no file needs a bold number.
it('keeps bold for titles', () => {
  expect(styles).not.toMatch(/font(-weight)?: (bold|[6-9]00)/)
})
