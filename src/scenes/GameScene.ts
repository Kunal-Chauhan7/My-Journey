import Player from "../entities/player";
import Phaser from "phaser";
import Platform from "../objects/Platform";


class GameScene extends Phaser.Scene{
  private player!: Player;

  constructor() {
    super("GameScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#87CEEB");

    const ground = this.add.rectangle(
      400, 570, 800, 60, 0x397d3b
    );

    this.physics.add.existing(ground, true);
		
		const playerGraphics = this.add.graphics();
		playerGraphics.fillStyle(0xffcc66);
		playerGraphics.fillRect(0,0,35,50);
		playerGraphics.generateTexture("player",35,50);
    playerGraphics.destroy();



		
		const platformGraphics = this.add.graphics();
		
		platformGraphics.fillStyle(0x397d3b);
		platformGraphics.fillRect(0,0,150,20);
		
		platformGraphics.generateTexture("platform",150,20);
		platformGraphics.destroy();
		
		const platform1 = new Platform(this, 300, 450, 150, 20);
		const platform2 = new Platform(this, 550, 350, 150, 20);

 		this.player = new Player(this,100,200);

    this.physics.add.collider(
      this.player, ground
    );
		this.physics.add.collider(
			this.player, platform1
		)
		this.physics.add.collider(
			this.player, platform2
		)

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

	update(){
		this.player.update();
	}
}

export default GameScene;
