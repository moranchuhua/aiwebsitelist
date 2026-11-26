export class PondAudio {
  private context?: AudioContext
  private master?: GainNode
  private enabled = false
  private volume = 0.35
  private note = 0
  async configure(enabled: boolean, volume: number, gesture = false) {
    this.enabled = enabled; this.volume = volume
    try {
      if (enabled && gesture && !this.context) {
        this.context = new AudioContext(); this.master = this.context.createGain(); this.master.connect(this.context.destination)
      }
      if (this.context && this.master) {
        this.master.gain.setTargetAtTime(enabled ? volume * 0.3 : 0, this.context.currentTime, 0.08)
        if (enabled && gesture && !document.hidden) await this.context.resume()
        else if (!enabled) await this.context.suspend()
      }
    } catch { /* Audio support is optional. */ }
  }
  async visibility(hidden: boolean) {
    try { if (hidden) await this.context?.suspend(); else if (this.enabled) await this.context?.resume() } catch { /* Browser may require another gesture. */ }
  }
  play(collected = false) {
    const ctx = this.context
    if (!ctx || !this.master || !this.enabled || ctx.state !== 'running' || !this.volume) return
    const notes = [261.63, 293.66, 329.63, 392, 440, 523.25]
    const frequency = collected ? notes[this.note++ % notes.length]! : 174.61
    for (const [multiple, level] of [[1, 0.65], [2, 0.16], [3, 0.04]]) {
      const oscillator = ctx.createOscillator(), envelope = ctx.createGain(), now = ctx.currentTime
      oscillator.frequency.value = frequency * multiple!
      envelope.gain.setValueAtTime(0, now); envelope.gain.linearRampToValueAtTime(level! * (collected ? 0.6 : 0.12), now + 0.018)
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 2.5)
      oscillator.connect(envelope); envelope.connect(this.master); oscillator.start(); oscillator.stop(now + 2.6)
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect() }
    }
  }
}
