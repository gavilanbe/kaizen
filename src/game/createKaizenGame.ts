import Phaser from 'phaser'
import { WORLD_HEIGHT, WORLD_WIDTH } from './gameData'
import { KaizenScene } from './KaizenScene'

export function createKaizenGame(parent: HTMLElement) {
  return new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    backgroundColor: '#071018',
    pixelArt: true,
    roundPixels: true,
    render: {
      antialias: false,
      roundPixels: true,
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: WORLD_WIDTH,
      height: WORLD_HEIGHT,
    },
    scene: [KaizenScene],
  })
}
