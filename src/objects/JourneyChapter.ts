import type { Journey } from '../data/journey';
import Phaser from "phaser";
class JourneyChapter extends Phaser.GameObjects.Container {
	
	private chapterData : Journey;
	constructor(scene: Phaser.Scene, x: number, y: number, chapterData:Journey) {
		super(scene, x, y);
		this.chapterData = chapterData;
		scene.add.existing(this);

		const background = scene.add.rectangle(0,0,220,100,0x333333);

		const title = scene.add.text(-100,-15,chapterData.title,{
			fontSize: "16px",
  		color: "#ffffff"
		});
		const period = scene.add.text(-100,10,chapterData.period,{
			fontSize: "14px",
			color: "#ffffff"
		});

		this.add([background,title,period]);

	}
}

export default JourneyChapter;