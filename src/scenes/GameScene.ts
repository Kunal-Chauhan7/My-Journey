import Phaser from "phaser";
import Player from "../entities/player";
import Platform from "../objects/Platform";
import JourneyChapter from "../objects/JourneyChapter";
import journeyData from "../data/journey";

class GameScene extends Phaser.Scene {
  private player!: Player;
  private ground!: Phaser.GameObjects.Rectangle;
  private platforms: Platform[] = [];

  constructor() {
    super("GameScene");
  }

  preload() {
    this.loadAssets();
  }

  private loadAssets() {
    this.load.image("sky", "assets/backgrounds/sky.png");
    this.load.image("mountains", "assets/backgrounds/mountains.png");
    this.load.image("forest", "assets/backgrounds/forest.png");

    this.load.image("buildings", "assets/environment/buildings.png");
    this.load.image("props", "assets/environment/props.png");

    this.load.image("terrain", "assets/tilesets/terrain.png");

    this.load.image(
      "player-sheet",
      "assets/characters/player.webp"
    );
  }

  create() {
    this.physics.world.setBounds(0, 0, 2000, 600);
    this.cameras.main.setBounds(0, 0, 2000, 600);

    this.createBackground();
    this.createPlayerFrames();
    this.createPropFrames();
    this.createTerrainFrames();
    this.createAnimations();
    this.createWorld();
    this.createEnvironmentProps();
    this.createGroundDecorations();
    this.createPlayer();
    this.createCollisions();
    this.createUI();
    this.createJourneyChapters();
  }

  private createPlayerFrames(): void {
    const playerTexture = this.textures.get("player-sheet");
    const addFrames = (prefix: string, bounds: Array<[number, number]>) => {
      bounds.forEach(([left, right], index) => {
        playerTexture.add(
          `${prefix}-${index}`,
          0,
          left - 2,
          250,
          right - left + 5,
          220
        );
      });
    };

    addFrames("idle", [
      [21, 101],
      [136, 218],
      [252, 335],
      [367, 450]
    ]);

    addFrames("run", [
      [469, 573],
      [587, 698],
      [706, 818],
      [834, 936],
      [951, 1063],
      [1069, 1182],
      [1193, 1303],
      [1313, 1423]
    ]);

    addFrames("jump", [
      [1447, 1545],
      [1571, 1659],
      [1688, 1781],
      [1805, 1895],
      [1927, 2021],
      [2049, 2147]
    ]);
  }

  private createAnimations(): void {
    this.anims.create({
      key: "player-idle",
      frames: [
        { key: "player-sheet", frame: "idle-0" },
        { key: "player-sheet", frame: "idle-1" },
        { key: "player-sheet", frame: "idle-2" },
        { key: "player-sheet", frame: "idle-3" }
      ],
      frameRate: 5,
      repeat: -1
    });

    this.anims.create({
      key: "player-run",
      frames: this.anims.generateFrameNames("player-sheet", {
        prefix: "run-",
        start: 0,
        end: 7
      }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: "player-jump",
      frames: this.anims.generateFrameNames("player-sheet", {
        prefix: "jump-",
        start: 0,
        end: 5
      }),
      frameRate: 8,
      repeat: 0
    });
  }

  private createBackground() {
    const sky = this.add.image(0, 0, "sky");
    sky.setOrigin(0, 0);
    sky.setScale(2000 / sky.width);
    sky.setDepth(-3);

    const mountains = this.add.image(0, 0, "mountains");
    mountains.setOrigin(0, 0);
    mountains.setScale(2000 / mountains.width);
    mountains.setDepth(-2);

    const forest = this.add.image(0, 250, "forest");
    forest.setOrigin(0, 0);
    forest.setScale(2000 / forest.width);
    forest.setDepth(-1);
  }

  private createWorld() {
    const terrain = this.add.tileSprite(
      1000,
      550,
      2000,
      100,
      "terrain",
      "ground-tile"
    );

    terrain.setTileScale(0.9, 0.9);
    terrain.setDepth(0);

    this.ground = this.add.rectangle(
      1000,
      550,
      2000,
      100,
      0x000000
    );

    this.ground.setVisible(false);
    this.physics.add.existing(this.ground, true);

    this.platforms = [
      new Platform(this, 300, 450, 150, 20),
      new Platform(this, 550, 350, 150, 20)
    ];
  }

  private createPlayer() {
    this.player = new Player(this, 100, 200);

    this.cameras.main.startFollow(this.player);
  }

  private createCollisions() {
    this.physics.add.collider(this.player, this.ground);

    this.platforms.forEach(platform => {
      this.physics.add.collider(this.player, platform);
    });
  }

  private createUI() {
    const title = this.add.text(
      30,
      30,
      "MY DEVELOPER JOURNEY",
      {
        fontSize: "24px",
        color: "#ffffff"
      }
    );

    const instructions = this.add.text(
      30,
      70,
      "Use arrow keys to explore",
      {
        fontSize: "16px",
        color: "#ffffff"
      }
    );

    title.setScrollFactor(0);
    instructions.setScrollFactor(0);
    title.setDepth(10);
    instructions.setDepth(10);
  }

  private createJourneyChapters() {
    journeyData.forEach((chapterData, index) => {
      new JourneyChapter(
        this,
        400 + index * 400,
        300,
        chapterData
      );
    });
  }


  private createEnvironmentProps(): void {
    const tree1 = this.add.image(750, 540, "props", "tree-1");
    tree1.setOrigin(0.5, 1);
    tree1.setScale(0.65);
    tree1.setDepth(1);

    const tree2 = this.add.image(1250, 540, "props", "tree-2");
    tree2.setOrigin(0.5, 1);
    tree2.setScale(0.55);
    tree2.setDepth(1);

    const tree3 = this.add.image(1750, 540, "props", "tree-6");
    tree3.setOrigin(0.5, 1);
    tree3.setScale(0.55);
    tree3.setDepth(1);
  }

  private createPropFrames(): void {
    const texture = this.textures.get("props");

    const decorations = [
      { name: "tree-1", x: 11, y: 12, w: 273, h: 266 },
      { name: "tree-2", x: 300, y: 10, w: 319, h: 269 },
      { name: "tree-3", x: 633, y: 9, w: 246, h: 276 },
      { name: "tree-4", x: 892, y: 9, w: 255, h: 279 },
      { name: "tree-5", x: 1155, y: 30, w: 206, h: 258 },
      { name: "tree-6", x: 1369, y: 17, w: 164, h: 288 },
      

      { name: "flowers-white", x: 5, y: 450, w: 105, h: 100 },
      { name: "flowers-yellow", x: 115, y: 450, w: 110, h: 100 },
      { name: "flowers-pink", x: 225, y: 450, w: 110, h: 100 },
      { name: "flowers-purple", x: 340, y: 450, w: 110, h: 100 },
      { name: "flowers-blue", x: 455, y: 450, w: 100, h: 100 }
    ];

    decorations.forEach(decoration => {
      if (!texture.has(decoration.name)) {
        texture.add(
          decoration.name,
          0,
          decoration.x,
          decoration.y,
          decoration.w,
          decoration.h
        );
      }
    });

  }

  private createGroundDecorations(): void {
    const decorations = [
      { key: "bush-1", x: 450, scale: 0.6 },
      { key: "bush-2", x: 850, scale: 0.6 },
      { key: "bush-3", x: 1450, scale: 0.6 },

      { key: "flowers-white", x: 250, scale: 0.55 },
      { key: "flowers-yellow", x: 600, scale: 0.55 },
      { key: "flowers-pink", x: 1050, scale: 0.55 },
      { key: "flowers-purple", x: 1600, scale: 0.55 }
    ];

    decorations.forEach(prop => {
      const image = this.add.image(
        prop.x,
        570,
        "props",
        prop.key
      );

      image.setOrigin(0.5, 1);
      image.setScale(prop.scale);
      image.setDepth(1);
    });
  }


  private createTerrainFrames(): void {
    const texture = this.textures.get("terrain");

    if (!texture.has("ground-tile")) {
      texture.add(
        "ground-tile",
        0,
        20, 300,
        125, 105
      );
    }
  }

  update() {
    this.player.update();
  }
}

export default GameScene;