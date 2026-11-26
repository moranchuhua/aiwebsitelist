import './style.css'
import { loadSave } from './storage'
import { PondAudio } from './audio'
import { PondUI } from './ui'
import { PondGame } from './game'

const save = loadSave()
const audio = new PondAudio()
const ui = new PondUI(save, audio)
export const game = new PondGame(document.querySelector<HTMLCanvasElement>('#pond')!, save, audio, () => ui.collect(), () => ui.interact())
