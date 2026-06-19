export type GameStatus = 'ready' | 'running' | 'paused' | 'victory' | 'defeat'

export type TowerKind = {
  id: string
  name: string
  role: string
  trait: string
  dex: number
  cost: number
  range: number
  damage: number
  fireRate: number
  color: string
  projectileColor: number
  slow?: {
    multiplier: number
    duration: number
  }
  splashRadius?: number
}

export type EnemyKind = {
  id: string
  name: string
  dex: number
  hp: number
  speed: number
  reward: number
  scale: number
}

export type BuildSpot = {
  x: number
  y: number
}

export type WaveGroup = {
  kind: string
  count: number
  spacing: number
  pauseAfter?: number
}

export type WaveDefinition = {
  name: string
  bounty: number
  groups: WaveGroup[]
}

export const WORLD_WIDTH = 960
export const WORLD_HEIGHT = 540
export const STARTING_COINS = 180
export const STARTING_LIVES = 20

export const iconPath = (dex: number) => `/pokemon-icons/${dex}.png`

export const routePath = [
  { x: -44, y: 292 },
  { x: 112, y: 292 },
  { x: 132, y: 144 },
  { x: 304, y: 144 },
  { x: 316, y: 386 },
  { x: 492, y: 386 },
  { x: 502, y: 224 },
  { x: 674, y: 224 },
  { x: 700, y: 96 },
  { x: 842, y: 96 },
  { x: 850, y: 294 },
  { x: 1004, y: 294 },
] satisfies BuildSpot[]

export const buildSpots = [
  { x: 80, y: 178 },
  { x: 204, y: 232 },
  { x: 200, y: 420 },
  { x: 382, y: 116 },
  { x: 408, y: 304 },
  { x: 420, y: 456 },
  { x: 590, y: 150 },
  { x: 594, y: 330 },
  { x: 722, y: 302 },
  { x: 748, y: 154 },
  { x: 822, y: 406 },
  { x: 884, y: 188 },
] satisfies BuildSpot[]

export const towerRoster = [
  {
    id: 'pikachu',
    name: 'Pikachu',
    role: 'Cadencia alta',
    trait: 'Descargas limpias contra objetivos adelantados.',
    dex: 25,
    cost: 60,
    range: 132,
    damage: 13,
    fireRate: 540,
    color: '#e9bf36',
    projectileColor: 0xffd84f,
  },
  {
    id: 'bulbasaur',
    name: 'Bulbasaur',
    role: 'Control',
    trait: 'Semillas que frenan el avance de cada rival.',
    dex: 1,
    cost: 55,
    range: 118,
    damage: 9,
    fireRate: 680,
    color: '#61a85c',
    projectileColor: 0x78d06d,
    slow: {
      multiplier: 0.58,
      duration: 840,
    },
  },
  {
    id: 'charmander',
    name: 'Charmander',
    role: 'DPS corto',
    trait: 'Ascuas rápidas para limpiar grupos pequeños.',
    dex: 4,
    cost: 75,
    range: 105,
    damage: 10,
    fireRate: 360,
    color: '#df7848',
    projectileColor: 0xff794f,
  },
  {
    id: 'squirtle',
    name: 'Squirtle',
    role: 'Splash',
    trait: 'Burbuja expansiva con daño de área moderado.',
    dex: 7,
    cost: 70,
    range: 148,
    damage: 16,
    fireRate: 960,
    color: '#4ca3c7',
    projectileColor: 0x72d5ff,
    splashRadius: 44,
  },
  {
    id: 'abra',
    name: 'Abra',
    role: 'Francotirador',
    trait: 'Psíquico de largo alcance para amenazas pesadas.',
    dex: 63,
    cost: 95,
    range: 188,
    damage: 32,
    fireRate: 1260,
    color: '#c99047',
    projectileColor: 0xcaa1ff,
  },
  {
    id: 'eevee',
    name: 'Eevee',
    role: 'Tempo',
    trait: 'Ataque barato que estabiliza el inicio de la ruta.',
    dex: 133,
    cost: 40,
    range: 104,
    damage: 6,
    fireRate: 310,
    color: '#a5794f',
    projectileColor: 0xf0c28d,
  },
] satisfies TowerKind[]

export const enemyKinds = [
  { id: 'rattata', name: 'Rattata', dex: 19, hp: 34, speed: 78, reward: 8, scale: 1.75 },
  { id: 'magikarp', name: 'Magikarp', dex: 129, hp: 28, speed: 102, reward: 7, scale: 1.8 },
  { id: 'zubat', name: 'Zubat', dex: 41, hp: 31, speed: 116, reward: 8, scale: 1.8 },
  { id: 'machop', name: 'Machop', dex: 66, hp: 78, speed: 64, reward: 13, scale: 1.85 },
  { id: 'gastly', name: 'Gastly', dex: 92, hp: 58, speed: 86, reward: 13, scale: 1.9 },
  { id: 'dratini', name: 'Dratini', dex: 147, hp: 118, speed: 74, reward: 18, scale: 1.9 },
  { id: 'snorlax', name: 'Snorlax', dex: 143, hp: 360, speed: 42, reward: 58, scale: 2.1 },
  { id: 'dragonite', name: 'Dragonite', dex: 149, hp: 540, speed: 56, reward: 82, scale: 2.05 },
  { id: 'mewtwo', name: 'Mewtwo', dex: 150, hp: 760, speed: 64, reward: 120, scale: 2.05 },
] satisfies EnemyKind[]

export const waves = [
  {
    name: 'Ruta 1',
    bounty: 46,
    groups: [
      { kind: 'rattata', count: 10, spacing: 620 },
      { kind: 'magikarp', count: 6, spacing: 520 },
    ],
  },
  {
    name: 'Cueva Celeste',
    bounty: 58,
    groups: [
      { kind: 'zubat', count: 14, spacing: 430 },
      { kind: 'machop', count: 4, spacing: 850 },
    ],
  },
  {
    name: 'Torre Lavanda',
    bounty: 72,
    groups: [
      { kind: 'gastly', count: 12, spacing: 560 },
      { kind: 'zubat', count: 8, spacing: 360 },
      { kind: 'machop', count: 5, spacing: 780 },
    ],
  },
  {
    name: 'Safari Sprint',
    bounty: 90,
    groups: [
      { kind: 'magikarp', count: 18, spacing: 280 },
      { kind: 'dratini', count: 6, spacing: 760 },
      { kind: 'snorlax', count: 1, spacing: 1200 },
    ],
  },
  {
    name: 'Alto Mando',
    bounty: 130,
    groups: [
      { kind: 'machop', count: 10, spacing: 500 },
      { kind: 'gastly', count: 10, spacing: 460 },
      { kind: 'dratini', count: 8, spacing: 700 },
      { kind: 'dragonite', count: 1, spacing: 1000 },
    ],
  },
  {
    name: 'Proyecto Mewtwo',
    bounty: 0,
    groups: [
      { kind: 'zubat', count: 12, spacing: 260 },
      { kind: 'snorlax', count: 2, spacing: 1100 },
      { kind: 'dragonite', count: 2, spacing: 920 },
      { kind: 'mewtwo', count: 1, spacing: 1200 },
    ],
  },
] satisfies WaveDefinition[]

export const INITIAL_HUD = {
  status: 'ready',
  wave: 0,
  waveTotal: waves.length,
  coins: STARTING_COINS,
  lives: STARTING_LIVES,
  score: 0,
  enemies: 0,
  built: 0,
  speed: 1,
  selectedTowerId: towerRoster[0].id,
  message: 'Defiende la ruta',
} as const
