import { fighterSheets } from '../art/manifest'
import Phaser from 'phaser'
import { paintTextures } from '../art/forest'

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('preload')
  }
  preload() {
    paintTextures(this.textures)
    const { url, key, frameWidth, frameHeight } = fighterSheets.hero
    if (url) this.load.spritesheet(key, url, { frameWidth, frameHeight })
  }
  create() {
    this.scene.start('game')
  }
}
