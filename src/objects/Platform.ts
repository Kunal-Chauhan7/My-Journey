import Phaser from "phaser";
class Platform extends Phaser.Physics.Arcade.Sprite{
	constructor(secne:Phaser.Scene,x:number,y:number,width:number,height:number){
		super(secne,x,y,"platform");
		secne.add.existing(this);
		this.setDisplaySize(width,height);
		secne.physics.add.existing(this,true);
		(this.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
	}
}

export default Platform;
