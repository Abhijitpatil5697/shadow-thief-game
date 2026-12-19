import Phaser from 'phaser'

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('boot')
  }
  create() {
    this.cameras.main.setBackgroundColor('#100c24')
    this.scene.start('preload')
  }
}
