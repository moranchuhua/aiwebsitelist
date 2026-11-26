import type { Particle, Petal, Point, Ripple } from './types'

const TAU = Math.PI * 2
export function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(1, 0.76)
  ctx.shadowColor = '#315c5930'; ctx.shadowBlur = 13; ctx.shadowOffsetY = 9
  const g = ctx.createRadialGradient(-size * 0.3, -size * 0.4, 0, 0, 0, size)
  g.addColorStop(0, '#a8b99a'); g.addColorStop(0.6, '#86a38a'); g.addColorStop(1, '#6e9381')
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, size, 0.18, TAU - 0.15); ctx.closePath(); ctx.fill()
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#d7ddbc50'; ctx.lineWidth = 0.8
  for (let i = 0; i < 11; i++) { const a = 0.45 + i * 0.51; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.12) * size * 0.5, Math.sin(a + 0.12) * size * 0.5, Math.cos(a) * size * 0.92, Math.sin(a) * size * 0.92); ctx.stroke() }
  ctx.restore()
}
function lotus(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save(); ctx.translate(x, y)
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 7; i++) {
    ctx.save(); ctx.rotate(i * TAU / 7 + ring * 0.4); const g = ctx.createLinearGradient(0, 0, 0, -size)
    g.addColorStop(0, '#f1dcd1'); g.addColorStop(0.6, '#e7bdb9'); g.addColorStop(1, '#d49da7')
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 3); ctx.bezierCurveTo(-size * 0.55, -size * 0.3, -size * 0.25, -size * 0.8, 0, -size * (ring ? 0.7 : 1)); ctx.bezierCurveTo(size * 0.4, -size * 0.6, size * 0.5, -size * 0.15, 0, 3); ctx.fill(); ctx.restore()
  }
  ctx.fillStyle = '#e8d8a1'; ctx.beginPath(); ctx.ellipse(0, 0, size * 0.15, size * 0.12, 0, 0, TAU); ctx.fill(); ctx.restore()
}
function stone(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, angle: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.shadowColor = '#4a605325'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6
  const g = ctx.createLinearGradient(0, -size, 0, size); g.addColorStop(0, '#c4c7b7'); g.addColorStop(0.5, '#acb5a8'); g.addColorStop(1, '#8e9e93')
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, size, size * 0.62, 0, 0, TAU); ctx.fill(); ctx.restore()
}
function grass(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, t: number) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.19, length = size * (0.65 + (i % 3) * 0.16); ctx.strokeStyle = i % 2 ? '#7c9987' : '#a0b399'; ctx.lineWidth = 1.4 + i % 3; ctx.beginPath(); ctx.moveTo(i - 4, 0); ctx.quadraticCurveTo(Math.sin(a) * length * 0.5, -length * 0.6, Math.sin(a) * length + Math.sin(t + i) * 3, -length); ctx.stroke() }
  ctx.restore()
}
export class Renderer {
  ctx: CanvasRenderingContext2D
  background = document.createElement('canvas')
  width = 1; height = 1; dpr = 1
  private canvas: HTMLCanvasElement
  constructor(canvas: HTMLCanvasElement) { this.canvas = canvas; this.ctx = canvas.getContext('2d')! }
  resize(width: number, height: number, dpr: number) {
    this.width = width; this.height = height; this.dpr = dpr
    for (const c of [this.canvas, this.background]) { c.width = Math.round(width * dpr); c.height = Math.round(height * dpr) }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const c = this.background.getContext('2d')!; c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.fillStyle = '#f5f3eb'; c.fillRect(0, 0, width, height)
    c.save(); c.translate(width * 0.5, height * 0.51); c.scale(width * 0.485, height * 0.46)
    const water = c.createRadialGradient(-0.4, -0.5, 0, 0.1, 0.2, 1.3)
    water.addColorStop(0, '#d8e7db'); water.addColorStop(0.38, '#b9d4ce'); water.addColorStop(0.75, '#a1c7c4'); water.addColorStop(1, '#85b3b2')
    c.shadowColor = '#78988c28'; c.shadowBlur = 0.035; c.fillStyle = water
    c.beginPath(); c.moveTo(-0.98, -0.08); c.bezierCurveTo(-1.08, -0.66, -0.65, -1.02, -0.17, -0.95); c.bezierCurveTo(0.34, -1.08, 0.96, -0.85, 0.98, -0.22); c.bezierCurveTo(1.13, 0.3, 0.76, 0.98, 0.22, 0.96); c.bezierCurveTo(-0.32, 1.13, -1.02, 0.71, -0.98, -0.08); c.closePath(); c.fill(); c.clip()
    // Deterministic speckles are cached rather than generated on each frame.
    let seed = 97; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    for (let i = 0; i < 2700; i++) { c.fillStyle = i % 2 ? '#fff9e70b' : '#3e777507'; c.beginPath(); c.ellipse(random() * 2 - 1, random() * 2 - 1, 0.001 + random() * 0.005, 0.001 + random() * 0.004, 0, 0, TAU); c.fill() }
    c.restore()
  }
  draw(petals: Petal[], ripples: Ripple[], particles: Particle[], target: Point, time: number, reduced: boolean, enabled: number[], held?: { point: Point; start: number }) {
    const c = this.ctx, w = this.width, h = this.height, s = Math.min(w / 1000, h / 620), t = reduced ? 0 : time
    c.clearRect(0, 0, w, h); c.drawImage(this.background, 0, 0, w, h)
    // Broken, low-contrast reflections give the water a quiet sense of depth.
    c.lineWidth = 1
    for (let i = 0; i < 26; i++) { const x = w * (0.15 + ((i * 0.173) % 0.7)), y = h * (0.15 + ((i * 0.137) % 0.68)); c.strokeStyle = '#f8fff32b'; c.beginPath(); c.ellipse(x + Math.sin(t * 0.22 + i) * 5, y, (18 + i % 4 * 12) * s, 3 * s, -0.12, 0.1, 2.5); c.stroke() }
    if (enabled.includes(4)) { c.save(); c.translate(w * 0.34 + Math.sin(t * 0.14) * 35 * s, h * 0.72); c.rotate(Math.sin(t * 0.14) * 0.4); c.globalAlpha = 0.42; c.fillStyle = '#cfaa89'; c.beginPath(); c.ellipse(0, 0, 27 * s, 9 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-23 * s, 0); c.lineTo(-40 * s, -10 * s); c.lineTo(-37 * s, 12 * s); c.fill(); c.restore() }
    stone(c, w * 0.10, h * 0.76, 42 * s, 0.4); stone(c, w * 0.14, h * 0.82, 28 * s, -0.2); stone(c, w * 0.08, h * 0.82, 21 * s, -0.3)
    grass(c, w * 0.12, h * 0.78, 100 * s, t * 0.4); grass(c, w * 0.92, h * 0.29, 95 * s, t * 0.4)
    if (enabled.includes(1)) { grass(c, w * 0.82, h * 0.85, 95 * s, t * 0.4); grass(c, w * 0.77, h * 0.88, 67 * s, t * 0.4) }
    if (enabled.includes(2)) { stone(c, w * 0.87, h * 0.72, 43 * s, -0.2); stone(c, w * 0.91, h * 0.77, 29 * s, 0.3) }
    const glow = c.createRadialGradient(target.x, target.y, 4, target.x, target.y, 68 * Math.max(s, 0.65)); glow.addColorStop(0, '#fffbdc85'); glow.addColorStop(0.5, '#f7efc539'); glow.addColorStop(1, '#fff4bb00'); c.fillStyle = glow; c.beginPath(); c.arc(target.x, target.y, 68 * Math.max(s, 0.65), 0, TAU); c.fill()
    c.strokeStyle = '#fffbdf90'; c.lineWidth = 1; c.beginPath(); c.ellipse(target.x, target.y, 32 + Math.sin(t) * 2, 24 + Math.sin(t) * 1.5, -0.1, 0, TAU); c.stroke()
    leaf(c, target.x + 60 * s, target.y - 38 * s, 65 * s, -0.4 + Math.sin(t * 0.4) * 0.025)
    leaf(c, target.x + 119 * s, target.y + 13 * s, 43 * s, 1.7 + Math.sin(t * 0.3) * 0.03)
    leaf(c, w * 0.23, h * 0.27, 34 * s, 0.7 + Math.sin(t * 0.3) * 0.025)
    if (enabled.includes(0)) lotus(c, target.x + 75 * s, target.y - 58 * s, 36 * s)
    if (enabled.includes(3)) for (let i = 0; i < 7; i++) leaf(c, w * 0.28 + Math.sin(i * 3) * 30 * s, h * 0.8 + Math.cos(i * 2) * 12 * s, (7 + i % 3 * 2) * s, i)
    for (const r of ripples) { const alpha = Math.max(0, 1 - r.radius / r.max); c.lineWidth = 1.1; c.strokeStyle = `rgba(252,255,239,${alpha * 0.68})`; c.beginPath(); c.arc(r.x, r.y, r.radius, 0, TAU); c.stroke(); c.strokeStyle = `rgba(91,143,140,${alpha * 0.18})`; c.beginPath(); c.arc(r.x, r.y + 2, Math.max(0, r.radius - 6), 0, TAU); c.stroke() }
    for (const p of petals) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.angle + Math.sin(t * 0.6 + p.id) * 0.1); c.globalAlpha = Math.min(1, p.age / 1.5)
      c.shadowColor = '#567a7833'; c.shadowBlur = 5; c.shadowOffsetY = 4
      const g = c.createLinearGradient(0, -p.size, 0, p.size); g.addColorStop(0, p.tone ? '#f1d9ca' : '#f5d2d3'); g.addColorStop(1, p.tone ? '#dab5ad' : '#dba3b1'); c.fillStyle = g
      c.beginPath(); c.moveTo(0, -p.size); c.bezierCurveTo(p.size * 1.2, -p.size * 0.3, p.size * 0.6, p.size * 0.8, 0, p.size); c.bezierCurveTo(-p.size * 0.85, p.size * 0.35, -p.size * 0.7, -p.size * 0.4, 0, -p.size); c.fill()
      c.shadowColor = 'transparent'; c.strokeStyle = '#fff4e771'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(0, -p.size * 0.6); c.quadraticCurveTo(-2, 0, 0, p.size * 0.7); c.stroke(); c.restore()
    }
    for (const p of particles) { c.globalAlpha = p.life / p.max; c.fillStyle = '#fff9d7'; c.beginPath(); c.arc(p.x, p.y, 1.8, 0, TAU); c.fill() } c.globalAlpha = 1
    if (enabled.includes(5)) for (let i = 0; i < (reduced ? 3 : 12); i++) { c.globalAlpha = 0.3 + Math.sin(t + i) * 0.2; c.fillStyle = '#fffbd3'; c.beginPath(); c.arc(w * (0.2 + (i * 0.173) % 0.6), h * (0.2 + (i * 0.13) % 0.6) + Math.sin(t * 0.3 + i) * 7, 1.7, 0, TAU); c.fill() } c.globalAlpha = 1
    if (held) { c.strokeStyle = '#fffce4b0'; c.lineWidth = 2; c.beginPath(); c.arc(held.point.x, held.point.y, 9 + Math.min(1, (performance.now() - held.start) / 1100) * 15, 0, TAU); c.stroke() }
  }
}
