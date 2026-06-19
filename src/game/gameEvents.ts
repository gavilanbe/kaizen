import type { GameStatus } from './gameData'

export type HudSnapshot = {
  status: GameStatus
  wave: number
  waveTotal: number
  coins: number
  lives: number
  score: number
  enemies: number
  built: number
  speed: number
  selectedTowerId: string
  message: string
}

export type GameCommand =
  | { type: 'selectTower'; towerId: string }
  | { type: 'startWave' }
  | { type: 'togglePause' }
  | { type: 'toggleSpeed' }
  | { type: 'restart' }

const bus = new EventTarget()

export const gameEvents = {
  emitHud(snapshot: HudSnapshot) {
    bus.dispatchEvent(new CustomEvent<HudSnapshot>('hud', { detail: snapshot }))
  },

  onHud(handler: (snapshot: HudSnapshot) => void) {
    const listener = (event: Event) => {
      handler((event as CustomEvent<HudSnapshot>).detail)
    }
    bus.addEventListener('hud', listener)
    return () => bus.removeEventListener('hud', listener)
  },

  emitCommand(command: GameCommand) {
    bus.dispatchEvent(new CustomEvent<GameCommand>('command', { detail: command }))
  },

  onCommand(handler: (command: GameCommand) => void) {
    const listener = (event: Event) => {
      handler((event as CustomEvent<GameCommand>).detail)
    }
    bus.addEventListener('command', listener)
    return () => bus.removeEventListener('command', listener)
  },
}
