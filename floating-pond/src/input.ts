import type { Point } from './types'
export class PondInput {
  held?: { id: number; start: number; point: Point }
  constructor(canvas: HTMLCanvasElement, interact: () => void, release: (p: Point, power: number) => void) {
    const point = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    canvas.addEventListener('pointerdown', e => {
      if (this.held || (e.pointerType === 'mouse' && e.button !== 0)) return
      e.preventDefault(); interact(); canvas.setPointerCapture(e.pointerId)
      this.held = { id: e.pointerId, start: performance.now(), point: point(e) }
    })
    canvas.addEventListener('pointerup', e => {
      if (this.held?.id !== e.pointerId) return
      const held = this.held; this.held = undefined
      release(held.point, 1 + Math.min(1, (performance.now() - held.start) / 1100) * 0.65)
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    })
    for (const name of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(name, () => { this.held = undefined })
    window.addEventListener('blur', () => { this.held = undefined })
    canvas.addEventListener('contextmenu', e => e.preventDefault())
    canvas.addEventListener('keydown', e => {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) { interact(); release({ x: canvas.clientWidth * 0.43, y: canvas.clientHeight * 0.53 }, 1) } }
    })
  }
}
