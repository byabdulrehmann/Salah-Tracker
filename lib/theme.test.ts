import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { colors } from './theme.ts'

function contrast(a: string, b: string) {
  const [x, y] = [a, b].map((hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05
  })
  return Math.max(x, y) / Math.min(x, y)
}

test('text is readable on every surface and field outlines are visible', () => {
  for (const surface of [colors.background, colors.card, colors.deep]) {
    for (const ink of [colors.text, colors.muted, colors.mint, colors.red]) assert.ok(contrast(ink, surface) >= 4.5, `${ink} on ${surface}`)
    assert.ok(contrast(colors.outline, surface) >= 3, `outline on ${surface}`)
  }
  assert.ok(contrast(colors.onMint, colors.mint) >= 4.5)
  assert.ok(contrast(colors.text, colors.late) >= 4.5)
})

test('the app icon, splash and notifications use the same colours', () => {
  const { expo } = JSON.parse(readFileSync(new URL('../mobile/app.json', import.meta.url), 'utf8'))
  const plugin = (name: string) => expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === name)[1]
  assert.equal(expo.backgroundColor, colors.background)
  assert.equal(expo.android.adaptiveIcon.backgroundColor, colors.deep)
  assert.equal(plugin('expo-splash-screen').backgroundColor, colors.background)
  assert.equal(plugin('expo-notifications').color, colors.mint)
})
