import Phaser from "phaser";
import type { Journey } from "../data/journey";

class JourneyChapter extends Phaser.GameObjects.Container {
  private chapterData: Journey;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    chapterData: Journey
  ) {
    super(scene, x, y);

    this.chapterData = chapterData;

    const background = scene.add.rectangle(
      0, 0, 220, 100, 0x654321
    );

    const title = scene.add.text(
      0, -15, chapterData.title,
      {
        fontSize: "16px",
        color: "#ffffff",
        align: "center"
      }
    ).setOrigin(0.5);

    const period = scene.add.text(
      0, 20, chapterData.period,
      {
        fontSize: "14px",
        color: "#ffffff"
      }
    ).setOrigin(0.5);

    this.add([background, title, period]);

    scene.add.existing(this);
  }
}

export default JourneyChapter;