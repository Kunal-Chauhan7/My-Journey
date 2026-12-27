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
      0, 0, 140, 68, 0x654321
    );
    background.setStrokeStyle(4, 0xc28a42);
    background.setInteractive({ useHandCursor: true });
    background.on("pointerdown", () => {
      scene.events.emit("journey-interact", this.chapterData);
    });

    const title = scene.add.text(
      0, -16, chapterData.title,
      {
        fontSize: "12px",
        color: "#ffffff",
        align: "center",
        lineSpacing: 0,
        wordWrap: { width: 124 }
      }
    ).setOrigin(0.5);

    const period = scene.add.text(
      0, 17, chapterData.period,
      {
        fontSize: "11px",
        color: "#ffffff",
        align: "center",
        lineSpacing: 0,
        wordWrap: { width: 124 }
      }
    ).setOrigin(0.5);

    this.add([background, title, period]);
    this.setSize(140, 68);
    this.setDepth(1.5);

    scene.add.existing(this);
  }

}

export default JourneyChapter;