// Run inside an async function against the Vite development server.
// Uses deterministic petal positions to exercise the real collection path.
// This intentionally changes this browser profile's progress; use an isolated session.
export async function run() {
const { game } = await import('/src/main.ts')
const { loadSave, SAVE_KEY } = await import('/src/storage.ts')
cancelAnimationFrame(game.frame)
const results = []
const check = (name, condition) => { if (!condition) throw new Error(name); results.push(name) }
const petal = (x, y) => ({ id: 9001, x, y, vx: 0, vy: 0, angle: 0, size: 10, tone: 0, age: 2 })
game.petals = [petal(300, 300)]; game.ripples = []
game.ripple({ x: 275, y: 300 }, 1)
for (let i = 0; i < 20; i++) game.update(1 / 120)
check('波纹向外推动花瓣', game.petals[0].vx > 10 && game.petals[0].x > 300)
check('同一道波纹只施力一次', game.ripples[0].hit.size === 1)
const movement = dt => {
  game.petals = [petal(300, 300)]; game.ripples = []; game.time = 0; game.idle = 0
  game.ripple({ x: 275, y: 300 }, 1)
  for (let t = 0; t < 1 - dt / 2; t += dt) game.update(dt)
  return game.petals[0].x
}
check('30/120 帧率下位移差小于 3 像素', Math.abs(movement(1 / 30) - movement(1 / 120)) < 3)
game.ripples = []; game.petals = [petal(300, 300)]
for (let i = 0; i < 50; i++) game.ripple({ x: 295, y: 300 }, 1.65)
game.update(0.033)
check('速度和波纹数量有上限', Math.hypot(game.petals[0].vx, game.petals[0].vy) <= 72.001 && game.ripples.length <= 12)
game.petals = [petal(300, 300)]; game.ripples = []; game.idle = 16
game.update(0.033)
check('闲置时花瓣向目标漂移', game.petals[0].vx * (game.target.x - 300) + game.petals[0].vy * (game.target.y - 300) > 0)
game.ripple({ x: 100, y: 100 }, 1)
check('操作后退出闲置模式', game.idle === 0)
game.ripples = []
for (let i = 0; i < 30; i++) { game.petals = [petal(game.target.x + 2, game.target.y)]; game.update(0.016) }
check('实际吸附收集触发计数', Number(document.querySelector('#session-count').textContent) >= 30)
check('六种装饰全部解锁', game.save.unlocked.length === 6 && game.save.enabled.length === 6)
check('微光粒子数量受限', game.particles.length <= 80)
document.querySelector('#decor-toggle').click()
document.querySelector('[data-decor="0"]').click()
check('装饰可隐藏并存档', !loadSave().enabled.includes(0))
document.querySelector('[data-decor="0"]').click()
check('装饰可重新显示', loadSave().enabled.includes(0))
const saved = localStorage.getItem(SAVE_KEY)
localStorage.setItem(SAVE_KEY, '{bad')
check('损坏存档可容错', loadSave().total === 0)
localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, total: 10 }))
check('缺失字段可恢复', loadSave().unlocked.length === 2 && loadSave().volume === 0.35)
const original = Storage.prototype.getItem
Storage.prototype.getItem = () => { throw new Error('unavailable') }
check('存储不可用仍能初始化', loadSave().total === 0)
Storage.prototype.getItem = original
localStorage.setItem(SAVE_KEY, saved)
return { passed: results.length, results, saved: loadSave() }
}
