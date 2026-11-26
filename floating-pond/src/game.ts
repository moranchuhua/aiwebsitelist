import { CONFIG } from './config'
import { Renderer } from './renderer'
import { PondInput } from './input'
import type { Particle, Petal, Point, Ripple, Save } from './types'
import type { PondAudio } from './audio'

export class PondGame {
  petals: Petal[] = []; ripples: Ripple[] = []; particles: Particle[] = []
  target: Point = { x: 0, y: 0 }
  renderer: Renderer; input: PondInput
  private id = 0; private time = 0; private idle = 0; private spawn = 0; private last = 0; private frame = 0
  private save: Save; private audio: PondAudio; private collect: () => void
  constructor(canvas: HTMLCanvasElement, save: Save, audio: PondAudio, collect: () => void, interact: () => void) {
    this.save = save; this.audio = audio; this.collect = collect
    this.renderer = new Renderer(canvas)
    this.input = new PondInput(canvas, () => { this.idle = 0; interact() }, (p, power) => this.ripple(p, power))
    document.addEventListener('pointerdown', () => { this.idle = 0 })
    const resize = () => {
      const oldW = this.renderer.width, oldH = this.renderer.height, w = canvas.clientWidth, h = canvas.clientHeight
      this.renderer.resize(w, h, Math.min(devicePixelRatio || 1, CONFIG.maxDpr)); this.target = { x: w * 0.64, y: h * 0.46 }
      for (const p of this.petals) { p.x *= w / oldW; p.y *= h / oldH; this.contain(p) }
      this.ripples = []; this.particles = []; this.input.held = undefined
    }
    new ResizeObserver(resize).observe(canvas); resize()
    for (let i = 0; i < CONFIG.petals; i++) this.addPetal(true)
    document.addEventListener('visibilitychange', () => {
      this.input.held = undefined; void this.audio.visibility(document.hidden)
      if (document.hidden) { cancelAnimationFrame(this.frame); this.last = 0 }
      else { this.last = 0; this.frame = requestAnimationFrame(this.loop) }
    })
    this.frame = requestAnimationFrame(this.loop)
  }
  ripple(p: Point, power: number) {
    this.idle = 0
    this.ripples.push({ ...p, radius: 0, previous: 0, max: CONFIG.rippleRadius * power, power, hit: new Set() })
    if (this.ripples.length > CONFIG.maxRipples) this.ripples.shift()
    this.audio.play()
  }
  private addPetal(initial = false) {
    const w = this.renderer.width, h = this.renderer.height
    let x = 0, y = 0
    for (let i = 0; i < 30; i++) { x = w * (0.22 + Math.random() * 0.52); y = h * (0.24 + Math.random() * 0.5); if (Math.hypot(x - this.target.x, y - this.target.y) > 115) break }
    this.petals.push({ id: this.id++, x, y, vx: 0, vy: 0, angle: Math.random() * Math.PI * 2, size: 9 + Math.random() * 4, tone: Math.random() > 0.5 ? 1 : 0, age: initial ? 2 : 0 })
  }
  private contain(p: Petal) {
    const w = this.renderer.width, h = this.renderer.height
    const nx = (p.x - w * 0.5) / (w * 0.405), ny = (p.y - h * 0.51) / (h * 0.365), length = Math.hypot(nx, ny)
    if (length > 1) { p.x = w * 0.5 + nx / length * w * 0.405; p.y = h * 0.51 + ny / length * h * 0.365; p.vx *= -0.25; p.vy *= -0.25 }
  }
  update(dt: number) {
    this.time += dt; this.idle += dt; this.spawn += dt
    for (const r of this.ripples) { r.previous = r.radius; r.radius += CONFIG.rippleSpeed * dt }
    for (const p of this.petals) {
      p.age += dt
      for (const r of this.ripples) {
        const dx = p.x - r.x, dy = p.y - r.y, distance = Math.hypot(dx, dy)
        // One impulse per wave/petal pair; no per-frame force multiplier.
        if (!r.hit.has(p.id) && distance <= r.radius + p.size && distance >= r.previous - p.size - CONFIG.maxSpeed * dt) {
          r.hit.add(p.id); const angle = distance < 1 ? p.angle : Math.atan2(dy, dx), strength = CONFIG.impulse * r.power * (1 - distance / (r.max * 1.3))
          p.vx += Math.cos(angle) * strength; p.vy += Math.sin(angle) * strength
        }
      }
      let dx = this.target.x - p.x, dy = this.target.y - p.y; const distance = Math.hypot(dx, dy)
      const pull = distance < CONFIG.attraction ? (1 - distance / CONFIG.attraction) * 72 + 12 : this.idle > CONFIG.idleAfter ? CONFIG.idlePull : 0
      p.vx += (Math.sin(this.time * 0.25 + p.id) * CONFIG.current + dx / Math.max(1, distance) * pull) * dt
      p.vy += (Math.cos(this.time * 0.2 + p.id) * CONFIG.current * 0.6 + dy / Math.max(1, distance) * pull) * dt
      const damping = Math.exp(-CONFIG.damping * dt); p.vx *= damping; p.vy *= damping
      const speed = Math.hypot(p.vx, p.vy); if (speed > CONFIG.maxSpeed) { p.vx *= CONFIG.maxSpeed / speed; p.vy *= CONFIG.maxSpeed / speed }
      p.x += p.vx * dt; p.y += p.vy * dt; p.angle += (p.vx + p.vy) * dt * 0.002; this.contain(p)
      dx = this.target.x - p.x; dy = this.target.y - p.y
      if (Math.hypot(dx, dy) < CONFIG.capture) {
        p.age = -100; this.collect(); this.audio.play(true)
        for (let i = 0; i < (this.save.reduced ? 5 : 16); i++) { const angle = Math.random() * Math.PI * 2, speed = 8 + Math.random() * 25, life = 0.8 + Math.random(); this.particles.push({ x: p.x, y: p.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 6, life, max: life }) }
      }
    }
    this.petals = this.petals.filter(p => p.age > -10)
    this.ripples = this.ripples.filter(r => r.radius < r.max)
    for (const p of this.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt }
    this.particles = this.particles.filter(p => p.life > 0).slice(-CONFIG.maxParticles)
    if (this.petals.length < CONFIG.petals && this.spawn > CONFIG.respawnAfter) { this.addPetal(); this.spawn = 0 }
  }
  private loop = (now: number) => {
    if (document.hidden) return
    const dt = this.last ? Math.min(CONFIG.maxDelta, (now - this.last) / 1000) : 0; this.last = now
    this.update(dt); this.renderer.draw(this.petals, this.ripples, this.particles, this.target, this.time, this.save.reduced, this.save.enabled, this.input.held)
    this.frame = requestAnimationFrame(this.loop)
  }
}
