
import Phaser from "phaser";

class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super("GameScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#87CEEB");

    const ground = this.add.rectangle(
      400, 570, 800, 60, 0x397d3b
    );

    this.physics.add.existing(ground, true);

    this.player = this.add.rectangle(
      100, 450, 35, 50, 0xffcc66
    ) as any;

    this.physics.add.existing(this.player);

    const body = this.player.body as
      Phaser.Physics.Arcade.Body;

    body.setCollideWorldBounds(true);
    body.setGravityY(800);

    this.physics.add.collider(
      this.player, ground
    );

    this.cursors =
      this.input.keyboard!.createCursorKeys();

    this.add.text(30, 30,
      "MY DEVELOPER JOURNEY", {
        fontSize: "24px",
        color: "#ffffff"
      }
    );

    this.add.text(30, 70,
      "Use arrow keys to explore", {
        fontSize: "16px",
        color: "#ffffff"
      }
    );
  }

  update() {
    const body = this.player.body as
      Phaser.Physics.Arcade.Body;

    body.setVelocityX(0);

    if (this.cursors.left.isDown) {
      body.setVelocityX(-200);
    }

    if (this.cursors.right.isDown) {
      body.setVelocityX(200);
    }

    if (
      this.cursors.up.isDown &&
      body.blocked.down
    ) {
      body.setVelocityY(-450);
    }
  }
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: "#87CEEB",
  physics: {
    default: "arcade",
    arcade: {
      debug: false
    }
  },
  scene: [GameScene]
};

new Phaser.Game(config);
