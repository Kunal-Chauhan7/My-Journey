import Phaser from "phaser";

class Platform extends Phaser.GameObjects.Rectangle {
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number
  ) {
    super(scene, x, y, width, height, 0x000000);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    (this.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    this.setVisible(false);
  }
}

export default Platform;
