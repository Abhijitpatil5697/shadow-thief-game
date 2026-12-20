import Phaser from 'phaser'
import { world } from './gameConstants'
import BootScene from '../scenes/BootScene'
import PreloadScene from '../scenes/PreloadScene'
import GameScene from '../scenes/GameScene'

export function gameConfig(parent, bus) {
  return {
    parent,
    type: Phaser.AUTO,
    banner: false,
    scale: {
      width: world.width,
      height: world.height,
      mode: Phaser.Scale.EXPAND,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: world.gravity } },
    },
    callbacks: { preBoot: (game) => game.registry.set('bus', bus) },
    scene: [BootScene, PreloadScene, GameScene],
  }
}
