import Phaser from 'phaser'
import {
  STARTING_COINS,
  STARTING_LIVES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  buildSpots,
  enemyKinds,
  iconPath,
  routePath,
  towerRoster,
  waves,
  type BuildSpot,
  type EnemyKind,
  type GameStatus,
  type TowerKind,
  type WaveDefinition,
} from './gameData'
import { gameEvents, type GameCommand, type HudSnapshot } from './gameEvents'

type PendingSpawn = {
  kind: EnemyKind
  at: number
}

type EnemyUnit = {
  kind: EnemyKind
  shadow: Phaser.GameObjects.Ellipse
  image: Phaser.GameObjects.Image
  hpBack: Phaser.GameObjects.Rectangle
  hpFill: Phaser.GameObjects.Rectangle
  hp: number
  maxHp: number
  speed: number
  segmentIndex: number
  progress: number
  slowUntil: number
  dead: boolean
}

type TowerUnit = {
  kind: TowerKind
  padIndex: number
  x: number
  y: number
  base: Phaser.GameObjects.Arc
  image: Phaser.GameObjects.Image
  levelLabel: Phaser.GameObjects.Text
  level: number
  cooldown: number
}

type PadView = {
  spot: BuildSpot
  ring: Phaser.GameObjects.Arc
  glow: Phaser.GameObjects.Arc
  tower?: TowerUnit
}

const towerById = new Map(towerRoster.map((tower) => [tower.id, tower]))
const enemyById = new Map(enemyKinds.map((enemy) => [enemy.id, enemy]))
const levelText = ['I', 'II', 'III']

const hexColor = (color: string) => Number.parseInt(color.replace('#', ''), 16)
const spriteKey = (dex: number) => `pokemon-${dex}`

export class KaizenScene extends Phaser.Scene {
  private pads: PadView[] = []
  private towers: TowerUnit[] = []
  private enemies: EnemyUnit[] = []
  private spawnPlan: PendingSpawn[] = []
  private selectedTowerId = towerRoster[0].id
  private coins = STARTING_COINS
  private lives = STARTING_LIVES
  private score = 0
  private currentWave = 0
  private status: GameStatus = 'ready'
  private speed = 1
  private waveElapsed = 0
  private runtime = 0
  private hudTimer = 0
  private lastMessage = 'Defiende la ruta'
  private rangePreview?: Phaser.GameObjects.Arc
  private removeCommandListener?: () => void

  constructor() {
    super('KaizenScene')
  }

  preload() {
    const dexIds = new Set([
      ...towerRoster.map((tower) => tower.dex),
      ...enemyKinds.map((enemy) => enemy.dex),
    ])

    for (const dex of dexIds) {
      this.load.image(spriteKey(dex), iconPath(dex))
    }
  }

  create() {
    this.resetState()
    this.drawMap()
    this.createPads()

    this.rangePreview = this.add
      .circle(0, 0, 90, 0x44d4ff, 0.08)
      .setStrokeStyle(2, 0x44d4ff, 0.62)
      .setVisible(false)
      .setDepth(1200)

    this.removeCommandListener = gameEvents.onCommand((command) => this.handleCommand(command))
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.removeCommandListener?.())
    this.emitHud('Defiende la ruta')
  }

  update(_time: number, delta: number) {
    if (this.status !== 'running') {
      return
    }

    const scaledDelta = delta * this.speed
    this.runtime += scaledDelta
    this.waveElapsed += scaledDelta
    this.hudTimer += delta

    while (this.spawnPlan.length > 0 && this.spawnPlan[0].at <= this.waveElapsed) {
      const spawn = this.spawnPlan.shift()
      if (spawn) {
        this.spawnEnemy(spawn.kind)
      }
    }

    for (const enemy of [...this.enemies]) {
      this.moveEnemy(enemy, scaledDelta)
    }

    for (const tower of this.towers) {
      this.updateTower(tower, scaledDelta)
    }

    this.enemies = this.enemies.filter((enemy) => !enemy.dead)

    if (this.status === 'running' && this.spawnPlan.length === 0 && this.enemies.length === 0) {
      this.completeWave()
    }

    if (this.hudTimer > 130) {
      this.hudTimer = 0
      this.emitHud()
    }
  }

  private resetState() {
    this.pads = []
    this.towers = []
    this.enemies = []
    this.spawnPlan = []
    this.selectedTowerId = towerRoster[0].id
    this.coins = STARTING_COINS
    this.lives = STARTING_LIVES
    this.score = 0
    this.currentWave = 0
    this.status = 'ready'
    this.speed = 1
    this.waveElapsed = 0
    this.runtime = 0
    this.hudTimer = 0
    this.lastMessage = 'Defiende la ruta'
  }

  private drawMap() {
    const map = this.add.graphics()
    map.fillStyle(0x61c875, 1)
    map.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

    map.fillStyle(0x8ce86a, 0.35)
    map.fillRect(0, 0, 285, WORLD_HEIGHT)
    map.fillStyle(0x41b5a6, 0.22)
    map.fillRect(604, 0, 356, WORLD_HEIGHT)
    map.fillStyle(0xf4d65f, 0.16)
    map.fillRect(300, 348, 214, 192)
    map.fillStyle(0x3ba5dc, 0.42)
    map.fillRoundedRect(646, 382, 248, 92, 28)
    map.fillStyle(0x7be0ff, 0.18)
    map.fillRoundedRect(666, 398, 210, 56, 20)

    map.lineStyle(1, 0x173b35, 0.12)
    for (let x = 48; x < WORLD_WIDTH; x += 48) {
      map.lineBetween(x, 0, x, WORLD_HEIGHT)
    }
    for (let y = 36; y < WORLD_HEIGHT; y += 36) {
      map.lineBetween(0, y, WORLD_WIDTH, y)
    }

    this.strokeRoute(map, 78, 0x071018, 0.34)
    this.strokeRoute(map, 68, 0x44d4ff, 0.28)
    this.strokeRoute(map, 58, 0x101827, 1)
    this.strokeRoute(map, 44, 0x2d3b58, 1)
    this.strokeRoute(map, 5, 0xffcf38, 0.82)

    const trees = [
      [44, 62],
      [102, 470],
      [244, 82],
      [355, 482],
      [542, 72],
      [632, 438],
      [736, 470],
      [910, 54],
      [912, 430],
      [548, 294],
    ]

    for (const [x, y] of trees) {
      map.fillStyle(0x12301d, 0.28)
      map.fillEllipse(x + 4, y + 18, 32, 12)
      map.fillStyle(0x1e7a46, 0.96)
      map.fillCircle(x, y, 15)
      map.fillStyle(0x6dec80, 0.86)
      map.fillCircle(x - 6, y - 5, 9)
      map.fillStyle(0x145b36, 0.78)
      map.fillCircle(x + 8, y + 4, 10)
      map.fillStyle(0x71513a, 0.95)
      map.fillRect(x - 3, y + 11, 6, 16)
    }

    const crystals = [
      [172, 76, 0xff7d68],
      [474, 84, 0x8a6cff],
      [608, 512, 0xffcf38],
      [908, 364, 0x44d4ff],
      [82, 382, 0xffcf38],
    ]

    for (const [x, y, color] of crystals) {
      map.fillStyle(0x071018, 0.24)
      map.fillEllipse(x + 3, y + 8, 22, 8)
      map.fillStyle(color, 0.9)
      map.fillTriangle(x, y - 12, x - 8, y + 8, x + 8, y + 8)
      map.fillStyle(0xffffff, 0.35)
      map.fillTriangle(x, y - 8, x - 3, y + 4, x + 2, y + 4)
    }

    map.fillStyle(0x071018, 0.92)
    map.fillRoundedRect(0, 246, 42, 92, 8)
    map.fillRoundedRect(WORLD_WIDTH - 42, 248, 42, 92, 8)
    map.lineStyle(2, 0x44d4ff, 0.8)
    map.strokeRoundedRect(3, 250, 36, 84, 8)
    map.strokeRoundedRect(WORLD_WIDTH - 39, 252, 36, 84, 8)
    map.fillStyle(0xffcf38, 1)
    map.fillCircle(22, 292, 8)
    map.fillCircle(WORLD_WIDTH - 22, 294, 8)
  }

  private strokeRoute(
    graphics: Phaser.GameObjects.Graphics,
    width: number,
    color: number,
    alpha: number,
  ) {
    graphics.lineStyle(width, color, alpha)
    graphics.beginPath()
    graphics.moveTo(routePath[0].x, routePath[0].y)
    for (const point of routePath.slice(1)) {
      graphics.lineTo(point.x, point.y)
    }
    graphics.strokePath()
  }

  private createPads() {
    this.pads = buildSpots.map((spot, index) => {
      const glow = this.add
        .circle(spot.x, spot.y, 38, 0x44d4ff, 0.18)
        .setVisible(false)
        .setDepth(50)
      const ring = this.add
        .circle(spot.x, spot.y, 25, 0x0b1220, 0.84)
        .setStrokeStyle(3, 0x83f6ff, 0.74)
        .setDepth(55)
        .setInteractive({ useHandCursor: true })

      this.add.circle(spot.x, spot.y, 13, 0xffffff, 0.08).setDepth(56)
      this.add.circle(spot.x, spot.y, 6, 0xffcf38, 0.8).setDepth(57)

      ring.on('pointerover', () => this.showRangePreview(index))
      ring.on('pointerout', () => this.rangePreview?.setVisible(false))
      ring.on('pointerdown', () => this.handlePadPress(index))

      return { spot, ring, glow }
    })
  }

  private handleCommand(command: GameCommand) {
    if (command.type === 'selectTower') {
      if (towerById.has(command.towerId)) {
        this.selectedTowerId = command.towerId
        this.emitHud()
      }
      return
    }

    if (command.type === 'startWave') {
      this.startWave()
      return
    }

    if (command.type === 'togglePause') {
      if (this.status === 'running') {
        this.status = 'paused'
        this.emitHud('Pausa táctica')
      } else if (this.status === 'paused') {
        this.status = 'running'
        this.emitHud(waves[this.currentWave - 1]?.name ?? 'En combate')
      }
      return
    }

    if (command.type === 'toggleSpeed') {
      this.speed = this.speed === 1 ? 2 : 1
      this.emitHud(this.speed === 1 ? 'Ritmo normal' : 'Ritmo acelerado')
      return
    }

    if (command.type === 'restart') {
      this.scene.restart()
    }
  }

  private handlePadPress(index: number) {
    const pad = this.pads[index]
    if (!pad) {
      return
    }

    if (pad.tower) {
      this.upgradeTower(pad.tower)
      return
    }

    const kind = towerById.get(this.selectedTowerId)
    if (!kind) {
      return
    }

    if (this.coins < kind.cost) {
      this.pulsePad(pad, 0xd9534f)
      this.emitHud('Energía insuficiente')
      return
    }

    this.coins -= kind.cost
    const tower = this.createTower(kind, index, pad.spot)
    pad.tower = tower
    this.towers.push(tower)
    this.pulsePad(pad, hexColor(kind.color))
    this.emitHud(`${kind.name} desplegado`)
  }

  private createTower(kind: TowerKind, padIndex: number, spot: BuildSpot): TowerUnit {
    const color = hexColor(kind.color)
    const base = this.add
      .circle(spot.x, spot.y, 27, 0x071018, 0.92)
      .setStrokeStyle(4, color, 0.95)
      .setDepth(120)
    const image = this.add
      .image(spot.x, spot.y - 13, spriteKey(kind.dex))
      .setScale(2)
      .setDepth(spot.y + 130)
    const levelLabel = this.add
      .text(spot.x + 18, spot.y + 12, 'I', {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '11px',
        color: '#ffffff',
        backgroundColor: '#071018',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(spot.y + 132)

    return {
      kind,
      padIndex,
      x: spot.x,
      y: spot.y,
      base,
      image,
      levelLabel,
      level: 1,
      cooldown: 180,
    }
  }

  private upgradeTower(tower: TowerUnit) {
    if (tower.level >= 3) {
      this.emitHud(`${tower.kind.name} al máximo`)
      return
    }

    const cost = this.upgradeCost(tower)
    if (this.coins < cost) {
      this.pulsePad(this.pads[tower.padIndex], 0xd9534f)
      this.emitHud('Energía insuficiente')
      return
    }

    this.coins -= cost
    tower.level += 1
    tower.image.setScale(2 + tower.level * 0.12)
    tower.levelLabel.setText(levelText[tower.level - 1])
    tower.base.setStrokeStyle(4, hexColor(tower.kind.color), 1)
    this.pulsePad(this.pads[tower.padIndex], hexColor(tower.kind.color))
    this.emitHud(`${tower.kind.name} ${levelText[tower.level - 1]}`)
  }

  private upgradeCost(tower: TowerUnit) {
    return Math.round(tower.kind.cost * 0.6 + tower.level * 32)
  }

  private showRangePreview(index: number) {
    const pad = this.pads[index]
    const kind = pad?.tower?.kind ?? towerById.get(this.selectedTowerId)
    if (!pad || !kind || !this.rangePreview) {
      return
    }

    const range = pad.tower ? this.effectiveRange(pad.tower) : kind.range
    const color = hexColor(kind.color)
    this.rangePreview
      .setPosition(pad.spot.x, pad.spot.y)
      .setRadius(range)
      .setFillStyle(color, 0.06)
      .setStrokeStyle(2, color, 0.46)
      .setVisible(true)
  }

  private pulsePad(pad: PadView | undefined, color: number) {
    if (!pad) {
      return
    }

    pad.glow.setFillStyle(color, 0.24).setVisible(true).setScale(0.7)
    this.tweens.add({
      targets: pad.glow,
      scale: 1.28,
      alpha: 0,
      duration: 420,
      ease: 'Quad.easeOut',
      onComplete: () => {
        pad.glow.setVisible(false).setAlpha(1)
      },
    })
  }

  private startWave() {
    if (this.status !== 'ready' || this.currentWave >= waves.length) {
      return
    }

    const wave = waves[this.currentWave]
    this.currentWave += 1
    this.waveElapsed = 0
    this.spawnPlan = this.buildSpawnPlan(wave)
    this.status = 'running'
    this.emitHud(wave.name)
  }

  private buildSpawnPlan(wave: WaveDefinition) {
    const plan: PendingSpawn[] = []
    let at = 420

    for (const group of wave.groups) {
      const kind = enemyById.get(group.kind)
      if (!kind) {
        continue
      }

      for (let index = 0; index < group.count; index += 1) {
        plan.push({ kind, at })
        at += group.spacing
      }
      at += group.pauseAfter ?? 500
    }

    return plan
  }

  private spawnEnemy(kind: EnemyKind) {
    const start = routePath[0]
    const shadow = this.add
      .ellipse(start.x, start.y + 13, 38, 12, 0x152012, 0.26)
      .setDepth(start.y + 70)
    const image = this.add
      .image(start.x, start.y, spriteKey(kind.dex))
      .setScale(kind.scale)
      .setDepth(start.y + 80)
    const hpBack = this.add
      .rectangle(start.x, start.y - 30, 36, 5, 0x2b1f1a, 0.72)
      .setDepth(start.y + 81)
    const hpFill = this.add
      .rectangle(start.x - 18, start.y - 30, 36, 5, 0x83ca62, 1)
      .setOrigin(0, 0.5)
      .setDepth(start.y + 82)

    this.enemies.push({
      kind,
      shadow,
      image,
      hpBack,
      hpFill,
      hp: kind.hp,
      maxHp: kind.hp,
      speed: kind.speed,
      segmentIndex: 0,
      progress: 0,
      slowUntil: 0,
      dead: false,
    })
  }

  private moveEnemy(enemy: EnemyUnit, delta: number) {
    if (enemy.dead) {
      return
    }

    const slowFactor = enemy.slowUntil > this.runtime ? 0.58 : 1
    if (enemy.slowUntil <= this.runtime) {
      enemy.image.clearTint()
    }

    let remaining = (enemy.speed * slowFactor * delta) / 1000

    while (remaining > 0 && !enemy.dead) {
      const current = routePath[enemy.segmentIndex]
      const target = routePath[enemy.segmentIndex + 1]

      if (!target) {
        this.leakEnemy(enemy)
        return
      }

      const distance = Phaser.Math.Distance.Between(enemy.image.x, enemy.image.y, target.x, target.y)
      if (distance <= remaining) {
        enemy.image.setPosition(target.x, target.y)
        enemy.segmentIndex += 1
        enemy.progress = enemy.segmentIndex * 1000
        remaining -= distance
      } else {
        const angle = Phaser.Math.Angle.Between(enemy.image.x, enemy.image.y, target.x, target.y)
        enemy.image.x += Math.cos(angle) * remaining
        enemy.image.y += Math.sin(angle) * remaining
        enemy.progress =
          enemy.segmentIndex * 1000 +
          Phaser.Math.Distance.Between(current.x, current.y, enemy.image.x, enemy.image.y)
        remaining = 0
      }
    }

    this.syncEnemyParts(enemy)
  }

  private syncEnemyParts(enemy: EnemyUnit) {
    const x = enemy.image.x
    const y = enemy.image.y
    const ratio = Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1)
    enemy.shadow.setPosition(x, y + 13).setDepth(y + 70)
    enemy.image.setDepth(y + 80)
    enemy.hpBack.setPosition(x, y - 30).setDepth(y + 81)
    enemy.hpFill.setPosition(x - 18, y - 30).setDepth(y + 82)
    enemy.hpFill.displayWidth = Math.max(1, 36 * ratio)
    enemy.hpFill.setFillStyle(ratio > 0.42 ? 0x83ca62 : 0xe07a49, 1)
  }

  private updateTower(tower: TowerUnit, delta: number) {
    tower.cooldown -= delta
    if (tower.cooldown > 0) {
      return
    }

    const target = this.findTarget(tower)
    if (!target) {
      return
    }

    tower.image.setFlipX(target.image.x < tower.x)
    tower.cooldown = this.effectiveFireRate(tower)
    this.fireTower(tower, target)
  }

  private findTarget(tower: TowerUnit) {
    const range = this.effectiveRange(tower)
    let best: EnemyUnit | undefined

    for (const enemy of this.enemies) {
      if (enemy.dead) {
        continue
      }

      const distance = Phaser.Math.Distance.Between(tower.x, tower.y, enemy.image.x, enemy.image.y)
      if (distance <= range && (!best || enemy.progress > best.progress)) {
        best = enemy
      }
    }

    return best
  }

  private fireTower(tower: TowerUnit, target: EnemyUnit) {
    const color = tower.kind.projectileColor
    const line = this.add
      .line(0, 0, tower.x, tower.y - 16, target.image.x, target.image.y - 6, color, 0.92)
      .setOrigin(0, 0)
      .setLineWidth(3)
      .setDepth(1450)

    this.tweens.add({
      targets: line,
      alpha: 0,
      duration: 150,
      onComplete: () => line.destroy(),
    })

    const spark = this.add.circle(target.image.x, target.image.y - 7, 5, color, 0.92).setDepth(1451)
    this.tweens.add({
      targets: spark,
      scale: 2.8,
      alpha: 0,
      duration: 220,
      onComplete: () => spark.destroy(),
    })

    if (tower.kind.slow) {
      target.slowUntil = Math.max(target.slowUntil, this.runtime + tower.kind.slow.duration)
      target.image.setTint(0x80dcff)
    }

    this.damageEnemy(target, this.effectiveDamage(tower))

    if (tower.kind.splashRadius) {
      this.splashDamage(tower, target, tower.kind.splashRadius)
    }
  }

  private splashDamage(tower: TowerUnit, target: EnemyUnit, radius: number) {
    const ripple = this.add
      .circle(target.image.x, target.image.y, radius, tower.kind.projectileColor, 0.1)
      .setStrokeStyle(2, tower.kind.projectileColor, 0.38)
      .setDepth(1448)

    this.tweens.add({
      targets: ripple,
      scale: 1.24,
      alpha: 0,
      duration: 260,
      onComplete: () => ripple.destroy(),
    })

    for (const enemy of this.enemies) {
      if (enemy.dead || enemy === target) {
        continue
      }

      const distance = Phaser.Math.Distance.Between(
        target.image.x,
        target.image.y,
        enemy.image.x,
        enemy.image.y,
      )

      if (distance <= radius) {
        this.damageEnemy(enemy, this.effectiveDamage(tower) * 0.55)
      }
    }
  }

  private damageEnemy(enemy: EnemyUnit, damage: number) {
    if (enemy.dead) {
      return
    }

    enemy.hp -= damage
    this.syncEnemyParts(enemy)

    if (enemy.hp <= 0) {
      this.killEnemy(enemy)
    }
  }

  private killEnemy(enemy: EnemyUnit) {
    if (enemy.dead) {
      return
    }

    enemy.dead = true
    this.coins += enemy.kind.reward
    this.score += enemy.kind.reward * 10 + Math.round(enemy.maxHp)
    this.floatText(enemy.image.x, enemy.image.y - 30, `+${enemy.kind.reward}`, '#f2cf6b')
    this.destroyEnemyObjects(enemy)
  }

  private leakEnemy(enemy: EnemyUnit) {
    if (enemy.dead) {
      return
    }

    enemy.dead = true
    this.lives -= enemy.kind.id === 'snorlax' || enemy.kind.id === 'dragonite' ? 3 : 1
    this.floatText(WORLD_WIDTH - 44, 268, '-1', '#ff9580')
    this.destroyEnemyObjects(enemy)

    if (this.lives <= 0) {
      this.lives = 0
      this.status = 'defeat'
      this.spawnPlan = []
      this.emitHud('La ruta cayó')
    }
  }

  private destroyEnemyObjects(enemy: EnemyUnit) {
    enemy.shadow.destroy()
    enemy.image.destroy()
    enemy.hpBack.destroy()
    enemy.hpFill.destroy()
  }

  private floatText(x: number, y: number, text: string, color: string) {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '14px',
        fontStyle: '900',
        color,
        stroke: '#1f2419',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(1600)

    this.tweens.add({
      targets: label,
      y: y - 24,
      alpha: 0,
      duration: 700,
      ease: 'Quad.easeOut',
      onComplete: () => label.destroy(),
    })
  }

  private completeWave() {
    const wave = waves[this.currentWave - 1]
    this.coins += wave?.bounty ?? 0

    if (this.currentWave >= waves.length) {
      this.status = 'victory'
      this.emitHud('Liga defendida')
      return
    }

    this.status = 'ready'
    this.emitHud(`${wave?.name ?? 'Oleada'} completada`)
  }

  private effectiveRange(tower: TowerUnit) {
    return tower.kind.range + (tower.level - 1) * 18
  }

  private effectiveDamage(tower: TowerUnit) {
    return tower.kind.damage * (1 + (tower.level - 1) * 0.38)
  }

  private effectiveFireRate(tower: TowerUnit) {
    return tower.kind.fireRate * (1 - (tower.level - 1) * 0.12)
  }

  private emitHud(message?: string) {
    if (message) {
      this.lastMessage = message
    }

    const snapshot: HudSnapshot = {
      status: this.status,
      wave: this.currentWave,
      waveTotal: waves.length,
      coins: this.coins,
      lives: this.lives,
      score: this.score,
      enemies: this.enemies.filter((enemy) => !enemy.dead).length + this.spawnPlan.length,
      built: this.towers.length,
      speed: this.speed,
      selectedTowerId: this.selectedTowerId,
      message: this.lastMessage,
    }

    gameEvents.emitHud(snapshot)
  }
}
