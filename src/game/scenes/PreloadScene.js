import Phaser from 'phaser'
import { paintTextures } from '../art/forest'

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('preload')
  }
  preload() {
    paintTextures(this.textures)
  }
  create() {
    this.scene.start('game')
  }
}
