import Phaser from "phaser";

class Player extends Phaser.Physics.Arcade.Sprite {
    private cursor !: Phaser.Types.Input.Keyboard.CursorKeys;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, "player");
        scene.add.existing(this)
        scene.physics.add.existing(this)

        const body = this.body as Phaser.Physics.Arcade.Body;

        body.setGravityY(500);
        this.setCollideWorldBounds(true);

        const keyboard = scene.input.keyboard;

        if (keyboard){
            this.cursor = keyboard.createCursorKeys();
        }


    }

    update(){

        const body = this.body as Phaser.Physics.Arcade.Body;

        this.setVelocityX(0);

        if(this.cursor.left.isDown){
            this.setVelocityX(-200);
        }
        if (this.cursor.right.isDown){
            this.setVelocityX(200);
        }
        if (Phaser.Input.Keyboard.JustDown(this.cursor.up) && body.onFloor()){
            this.setVelocityY(-450);
        }
    }
}

export default Player;
