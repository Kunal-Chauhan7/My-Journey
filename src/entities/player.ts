import Phaser from "phaser";

class Player extends Phaser.Physics.Arcade.Sprite {
  private cursor!: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "player-sheet", "idle-0");

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;

    body.setGravityY(500);

    this.setCollideWorldBounds(true);
    this.setOrigin(0.5, 1);

    const keyboard = scene.input.keyboard;

    if (keyboard) {
      this.cursor = keyboard.createCursorKeys();
    }

    this.setScale(0.5);

    this.play("player-idle");
  }

  update() {
    const body = this.body as Phaser.Physics.Arcade.Body;

    body.setVelocityX(0);

    // Horizontal movement
    if (this.cursor.left.isDown) {
      body.setVelocityX(-200);
      this.setFlipX(true);
    } 
    else if (this.cursor.right.isDown) {
      body.setVelocityX(200);
      this.setFlipX(false);
    }

    // Jump
    if (
      Phaser.Input.Keyboard.JustDown(this.cursor.up) &&
      body.onFloor()
    ) {
      body.setVelocityY(-450);
    }

    // Animation selection
    if (!body.onFloor()) {
      this.play("player-jump", true);
    }
    else if (body.velocity.x !== 0) {
      this.play("player-run", true);
    }
    else {
      this.play("player-idle", true);
    }
  }
}

export default Player;