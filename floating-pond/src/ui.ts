import { DECORATIONS } from './config'
import type { Save } from './types'
import { saveProgress } from './storage'
import type { PondAudio } from './audio'

const paths: Record<string, string> = {
  lotus: '<path d="M24 39C8 36 7 24 8 21c10 0 16 6 16 18Zm0 0C40 36 41 24 40 21c-10 0-16 6-16 18Z"/><path d="M24 37C12 27 18 15 24 9c6 6 12 18 0 28Z"/>',
  grass: '<path d="M24 40V14m0 26C20 20 14 15 10 13m14 27c4-20 10-25 14-27M23 38C15 33 10 24 9 23m16 15c8-5 13-14 14-15"/>',
  stone: '<path d="M8 31c0-8 9-12 17-11s15 6 15 12c0 8-33 9-32-1Z"/><path d="M17 20c0-5 6-9 12-8s11 5 10 12M13 30c4-4 10-5 15-4"/>',
  leaf: '<path d="M10 28c-2-11 11-19 23-16 10 14-1 29-14 24l7-10Z"/><path d="m12 20 11 4m-4-10 7 8"/>',
  fish: '<path d="M11 25c8-16 20-16 25-1-5 14-17 15-25 1Zm0 0-7-8v16Z"/><path d="m24 15 4-5 3 7m-7 17 4 5 3-8"/><circle cx="31" cy="23" r="1"/>',
  spark: '<path d="m24 7 4 13 13 4-13 4-4 13-4-13-13-4 13-4Z"/><path d="m38 7 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>',
  sound: '<path d="m9 19 7 0 9-7v24l-9-7H9Z"/><path d="M31 17c5 4 5 10 0 14m5-19c9 7 9 17 0 24"/>',
  mute: '<path d="m9 19 7 0 9-7v24l-9-7H9Z"/><path d="m32 19 9 10m0-10-9 10"/>',
  settings: '<circle cx="24" cy="24" r="6"/><path d="m20 9 8 0 1 5 4 2 5-1 4 7-4 4-1 4 1 5-7 4-4-4-5-1-5 1-4-7 4-4 1-4-1-5 7-4Z"/>',
}
export const icon = (name: string) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.leaf}</svg>`
export class PondUI {
  session = 0
  private toastTimer = 0
  private save: Save; private audio: PondAudio
  constructor(save: Save, audio: PondAudio) {
    this.save = save; this.audio = audio
    document.querySelector('#app')!.innerHTML = `
      <header class="topbar"><div class="brand"><div class="brand-mark">${icon('leaf')}</div><div><h1>浮光小池<span class="brand-dot">。</span></h1><p>偷得浮生 · 片刻清闲</p></div><span class="brand-divider"></span><div class="session">本次拾光 <strong id="session-count">0</strong><span>片花瓣</span></div></div>
      <nav aria-label="池塘设置"><button id="sound" class="icon-button" aria-label="开启声音" title="开启声音"></button><button id="settings-button" class="icon-button" aria-label="打开设置" aria-expanded="false">${icon('settings')}</button></nav></header>
      <main class="pond-wrap"><div class="pond-caption"><span class="little-line"></span> 一方小池，安放心绪</div><canvas id="pond" tabindex="0" aria-label="池塘水面。轻点产生涟漪，长按释放推动花瓣；也可按空格或回车。"></canvas>
      <div id="intro" class="intro"><span class="intro-ring"></span><h2>轻点水面，送花瓣回家。</h2><p>让涟漪带走纷扰，让花瓣慢慢靠岸</p><span class="intro-small">轻点泛起涟漪 · 长按蓄起温柔的力量</span></div>
      <div class="target-note">微光处，是花瓣的家 <span>↗</span></div><div id="toast" role="status" class="toast"></div>
      <div class="water-note"><span></span> 不必匆忙，池水自有方向</div></main>
      <footer><div class="progress-copy">${icon('spark')}<div><p id="progress-title"></p><span id="progress-subtitle"></span></div></div><button id="decor-toggle" class="decor-toggle" aria-controls="decorations" aria-expanded="false">${icon('lotus')}<span>装点小池</span><span class="unlock-count"></span><span class="chevron">⌃</span></button><span class="footer-note">此刻，只管放松</span></footer>
      <section id="decorations" class="decorations" aria-label="池塘装饰" hidden><div class="decor-heading"><span>把喜欢的风景，留在小池</span><button id="decor-close" aria-label="收起装饰栏">收起 ↓</button></div><div id="decor-list" class="decor-list"></div><p class="decor-help">每拾起 5 片花瓣，遇见一种新风景 · 点击已解锁装饰即可显示或收起</p></section>
      <section id="settings" class="settings" aria-label="设置" hidden><div class="settings-heading"><h2>小池设置</h2><button id="settings-close" class="close-button" aria-label="关闭设置">×</button></div><label class="setting-row" for="sound-check"><span>池畔琴音<small>由你开启，随花瓣轻响</small></span><input id="sound-check" type="checkbox" role="switch"></label><label class="volume-row" for="volume">声音音量 <output id="volume-output"></output><input id="volume" type="range" min="0" max="100" step="1"></label><label class="setting-row" for="reduced"><span>减少动态效果<small>更安静的水面，更少的微光</small></span><input id="reduced" type="checkbox" role="switch"></label><p class="save-note">进度会自动留在此浏览器中</p></section>`
    this.render()
    this.button('sound', () => this.setSound(!save.sound))
    this.button('settings-button', () => this.toggleSettings())
    this.button('settings-close', () => this.toggleSettings(false))
    this.button('decor-toggle', () => this.toggleDecor())
    this.button('decor-close', () => { this.toggleDecor(false); document.querySelector<HTMLButtonElement>('#decor-toggle')!.focus() })
    document.querySelector('#sound-check')!.addEventListener('change', e => this.setSound((e.target as HTMLInputElement).checked))
    document.querySelector('#volume')!.addEventListener('input', e => { save.volume = Number((e.target as HTMLInputElement).value) / 100; this.persist(); void audio.configure(save.sound, save.volume, true); this.renderSettings() })
    document.querySelector('#reduced')!.addEventListener('change', e => { save.reduced = (e.target as HTMLInputElement).checked; this.persist(); this.renderSettings() })
    document.querySelector('#decor-list')!.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-decor]'); if (!b || b.disabled) return
      const id = Number(b.dataset.decor); save.enabled = save.enabled.includes(id) ? save.enabled.filter(i => i !== id) : [...save.enabled, id]; this.persist(); this.renderDecor()
      document.querySelector<HTMLButtonElement>(`[data-decor="${id}"]`)?.focus()
    })
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { this.toggleSettings(false); this.toggleDecor(false) } })
    document.addEventListener('pointerdown', e => { if (!(e.target as HTMLElement).closest('#settings, #settings-button')) this.toggleSettings(false) })
  }
  private button(id: string, fn: () => void) { document.getElementById(id)!.addEventListener('click', fn) }
  private persist() { saveProgress(this.save) }
  private setSound(enabled: boolean) { this.save.sound = enabled; void this.audio.configure(enabled, this.save.volume, true); this.persist(); this.renderSettings(); if (enabled) this.audio.play(true) }
  interact() { document.querySelector('#intro')!.classList.add('gone'); void this.audio.configure(this.save.sound, this.save.volume, true) }
  collect() {
    this.session++; this.save.total++
    const count = Math.min(6, Math.floor(this.save.total / 5))
    if (count > this.save.unlocked.length) {
      const id = count - 1; this.save.unlocked.push(id); this.save.enabled.push(id)
      const toast = document.querySelector('#toast')!; toast.textContent = `新风景 · ${DECORATIONS[id]!.name}已来到小池`; toast.classList.add('show')
      clearTimeout(this.toastTimer); this.toastTimer = window.setTimeout(() => toast.classList.remove('show'), 4600)
    }
    this.persist(); this.render()
  }
  private render() {
    document.querySelector('#session-count')!.textContent = String(this.session)
    const done = this.save.unlocked.length === 6
    document.querySelector('#progress-title')!.textContent = done ? '六种风景，都已与你相遇' : `再拾 ${5 - this.save.total % 5} 片，遇见${DECORATIONS[Math.floor(this.save.total / 5)]!.name}`
    document.querySelector('#progress-subtitle')!.textContent = `已拾起 ${this.save.total} 片温柔时光`
    document.querySelector('.unlock-count')!.textContent = `${this.save.unlocked.length} / 6`
    this.renderDecor(); this.renderSettings()
  }
  private renderDecor() {
    document.querySelector('#decor-list')!.innerHTML = DECORATIONS.map((d, i) => {
      const unlocked = this.save.unlocked.includes(i), enabled = this.save.enabled.includes(i)
      return `<button data-decor="${i}" class="decor-card ${enabled ? 'active' : ''}" ${unlocked ? `aria-pressed="${enabled}"` : 'disabled'} aria-label="${d.name}${unlocked ? '' : `，累计收集 ${(i + 1) * 5} 片后解锁`}"><span class="decor-art">${icon(d.icon)}</span><span>${d.name}</span><small>${unlocked ? enabled ? '已放入小池 · ✓' : '轻点放入' : `${(i + 1) * 5} 片解锁`}</small></button>`
    }).join('')
  }
  private renderSettings() {
    const sound = document.querySelector<HTMLButtonElement>('#sound')!; sound.innerHTML = icon(this.save.sound ? 'sound' : 'mute'); sound.setAttribute('aria-label', this.save.sound ? '关闭声音' : '开启声音'); sound.title = this.save.sound ? '关闭声音' : '开启声音'; sound.setAttribute('aria-pressed', String(this.save.sound))
    document.querySelector<HTMLInputElement>('#sound-check')!.checked = this.save.sound
    document.querySelector<HTMLInputElement>('#volume')!.value = String(Math.round(this.save.volume * 100))
    document.querySelector('#volume-output')!.textContent = `${Math.round(this.save.volume * 100)}%`
    document.querySelector<HTMLInputElement>('#reduced')!.checked = this.save.reduced
    document.documentElement.classList.toggle('reduced-motion', this.save.reduced)
  }
  private toggleSettings(open = document.querySelector<HTMLElement>('#settings')!.hidden) {
    const panel = document.querySelector<HTMLElement>('#settings')!, wasOpen = !panel.hidden; panel.hidden = !open
    document.querySelector('#settings-button')!.setAttribute('aria-expanded', String(open))
    if (open) document.querySelector<HTMLButtonElement>('#settings-close')!.focus()
    else if (wasOpen && panel.contains(document.activeElement)) document.querySelector<HTMLButtonElement>('#settings-button')!.focus()
  }
  private toggleDecor(open = document.querySelector<HTMLElement>('#decorations')!.hidden) {
    document.querySelector<HTMLElement>('#decorations')!.hidden = !open
    document.querySelector('#decor-toggle')!.setAttribute('aria-expanded', String(open))
  }
}
