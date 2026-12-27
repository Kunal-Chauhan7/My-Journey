import Phaser from "phaser";
import Player from "../entities/player";
import Platform from "../objects/Platform";
import JourneyChapter from "../objects/JourneyChapter";
import journeyData, { type Journey } from "../data/journey";

const WORLD_WIDTH = 4300;
const WORLD_HEIGHT = 640;
const CHAPTER_POSITIONS = [220, 800, 1380, 1960, 2540, 3120, 3700];
const CHAPTER_SIGN_OFFSETS = [180, 213, 213, 213, 213, 213, 213];
const PROFILE_LINKS = [
  { label: "GitHub", url: "https://github.com/Kunal-Chauhan7" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/kunal-chauhan1623/" },
  { label: "Email", url: "mailto:kunalchauhan1623@gmail.com" }
];

class GameScene extends Phaser.Scene {
  private player!: Player;
  private ground!: Phaser.GameObjects.Rectangle;
  private platforms: Platform[] = [];
  private chapters: Array<{ data: Journey; x: number }> = [];
  private exploredChapters = new Set<Journey>();
  private promptText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private hudText!: Phaser.GameObjects.Text;
  private checkpointText!: Phaser.GameObjects.Text;
  private helpText!: Phaser.GameObjects.Text;
  private soundButton!: Phaser.GameObjects.Text;
  private cheatForm!: HTMLFormElement;
  private cheatInputElement!: HTMLInputElement;
  private cheatStatus!: HTMLElement;
  private cheatEffectElement!: HTMLDivElement;
  private cheatEffectTimeout?: number;
  private profileLinks: Phaser.GameObjects.Text[] = [];
  private touchControlItems: Array<{
    background: Phaser.GameObjects.Arc;
    label: Phaser.GameObjects.Text;
    control: "left" | "right" | "jump";
  }> = [];
  private screenOverlay?: Phaser.GameObjects.Container;
  private detailOverlay?: Phaser.GameObjects.Container;
  private activeScreen?: {
    title: string;
    message: string;
    actionLabel: string;
    onAction: () => void;
    bodyFontSize: number;
  };
  private activeJourney?: Journey;
  private backgroundMusic?: Phaser.Sound.BaseSound;
  private started = false;
  private paused = false;
  private completed = false;
  private collectedCount = 0;
  private checkpointX = 100;
  private nextCheckpoint = 0;
  private readonly cheatCodes: Record<string, () => void> = {
    kanu: () => this.createCheatHeart(0xff5c8a, 0xffc1d6),
    rekha: () => this.createCheatHeart(0xe32636, 0xffb3b3),
    pardeep: () => this.createCheatEmoji("💪"),
    kuhu: () => this.createCheatEmoji("😘")
  };
  private touchControls = { left: false, right: false, jump: false };
  private audioContext?: AudioContext;
  private musicEnabled = true;

  constructor() {
    super("GameScene");
  }

  private handlePlayerJump(): void {
    this.playTone(392, 0.12, 0.035);
  }

  preload() {
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;
    const loadingText = this.add.text(centerX, centerY, "Loading journey...", {
      fontSize: "22px",
      color: "#ffffff"
    }).setOrigin(0.5);
    const loadingBar = this.add.graphics();
    const barWidth = Math.min(300, this.scale.width - 48);

    this.load.on("progress", (progress: number) => {
      loadingBar.clear();
      loadingBar.fillStyle(0x173a42, 1);
      loadingBar.fillRoundedRect(
        centerX - barWidth / 2,
        centerY + 40,
        barWidth,
        16,
        8
      );
      loadingBar.fillStyle(0x72d572, 1);
      loadingBar.fillRoundedRect(
        centerX - barWidth / 2,
        centerY + 40,
        barWidth * progress,
        16,
        8
      );
    });
    this.load.once("complete", () => {
      loadingBar.destroy();
      loadingText.destroy();
      this.load.off("progress");
    });
    this.loadAssets();
  }

  private loadAssets() {
    this.load.image("sky", "assets/backgrounds/sky.png");
    this.load.image("mountains", "assets/backgrounds/mountains.png");
    this.load.image("forest", "assets/backgrounds/forest.png");

    this.load.image("buildings", "assets/environment/buildings.png");
    this.load.image("props", "assets/environment/props.png");

    this.load.image("terrain", "assets/tilesets/terrain.png");
    this.load.audio(
      "journey-music",
      "assets/music/1-05.%20Littleroot%20Town.mp3"
    );

    this.load.image(
      "player-sheet",
      "assets/characters/player.webp"
    );
  }

  create() {
    this.platforms = [];
    this.chapters = [];
    this.exploredChapters.clear();
    this.started = false;
    this.paused = false;
    this.completed = false;
    this.collectedCount = 0;
    this.checkpointX = 100;
    this.nextCheckpoint = 0;
    this.touchControls = { left: false, right: false, jump: false };
    this.profileLinks = [];
    this.touchControlItems = [];
    this.screenOverlay = undefined;
    this.detailOverlay = undefined;
    this.activeScreen = undefined;
    this.activeJourney = undefined;

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.createBackground();
    this.backgroundMusic = this.sound.add("journey-music", {
      loop: true,
      volume: 0.35
    });
    this.createPlayerFrames();
    this.createPropFrames();
    this.createTerrainFrames();
    this.createBuildingFrames();
    this.createAnimations();
    this.createWorld();
    this.createTerrainFeatures();
    this.createLandmarks();
    this.createEnvironmentProps();
    this.createGroundDecorations();
    this.createPlayer();
    this.createCollisions();
    this.createCollectibles();
    this.createUI();
    this.createTouchControls();
    this.createJourneyChapters();
    this.createKeys();
    this.createStartScreen();

    this.events.on("journey-interact", this.openJourneyDetails, this);
    this.events.on("player-jump", this.handlePlayerJump, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanupScene, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.handleResize();
  }

  private createPlayerFrames(): void {
    const playerTexture = this.textures.get("player-sheet");
    const addFrames = (prefix: string, bounds: Array<[number, number]>) => {
      bounds.forEach(([left, right], index) => {
        const frame = `${prefix}-${index}`;
        if (playerTexture.has(frame)) return;

        playerTexture.add(
          frame,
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
    const animations = [
      {
        key: "player-idle",
        frames: [
          { key: "player-sheet", frame: "idle-0" },
          { key: "player-sheet", frame: "idle-1" },
          { key: "player-sheet", frame: "idle-2" },
          { key: "player-sheet", frame: "idle-3" }
        ],
        frameRate: 5,
        repeat: -1
      },
      {
        key: "player-run",
        frames: this.anims.generateFrameNames("player-sheet", {
          prefix: "run-",
          start: 0,
          end: 7
        }),
        frameRate: 10,
        repeat: -1
      },
      {
        key: "player-jump",
        frames: this.anims.generateFrameNames("player-sheet", {
          prefix: "jump-",
          start: 0,
          end: 5
        }),
        frameRate: 8,
        repeat: 0
      }
    ];

    animations.forEach(animation => {
      if (!this.anims.exists(animation.key)) {
        this.anims.create(animation);
      }
    });
  }

  private createBackground() {
    const sky = this.add.image(0, 0, "sky");
    sky.setOrigin(0, 0);
    sky.setScale(WORLD_WIDTH / sky.width);
    sky.setDepth(-3);
    sky.setScrollFactor(0.12, 0);

    const mountains = this.add.image(0, 0, "mountains");
    mountains.setOrigin(0, 0);
    mountains.setScale(WORLD_WIDTH / mountains.width);
    mountains.setDepth(-2);
    mountains.setScrollFactor(0.3, 0);

    const forest = this.add.image(0, 250, "forest");
    forest.setOrigin(0, 0);
    forest.setScale(WORLD_WIDTH / forest.width);
    forest.setDepth(-1);
    forest.setScrollFactor(0.62, 0);
  }

  private createWorld() {
    const soil = this.add.rectangle(
      WORLD_WIDTH / 2,
      550,
      WORLD_WIDTH,
      100,
      0x704124
    );
    soil.setDepth(-0.25);

    const terrain = this.add.tileSprite(
      WORLD_WIDTH / 2,
      550,
      WORLD_WIDTH,
      100,
      "terrain",
      "ground-repeat"
    );

    terrain.setTileScale(0.95, 0.95);
    terrain.setDepth(0);

    this.ground = this.add.rectangle(WORLD_WIDTH / 2, 558, WORLD_WIDTH, 84, 0x000000);
    this.ground.setVisible(false);
    this.physics.add.existing(this.ground, true);

    this.platforms = [
      new Platform(this, 1166, 360, 120, 18),
      new Platform(this, 3470, 360, 120, 18)
    ];

    this.platforms.forEach(platform => {
      const scale = platform.width / 228;
      const grassSurfaceOffset = 17 * scale;
      const visual = this.add.image(
        platform.x,
        platform.y - platform.height / 2 - grassSurfaceOffset,
        "terrain",
        "platform-piece"
      );

      visual.setOrigin(0.5, 0);
      visual.setScale(scale);
      visual.setDepth(0);
    });
  }

  private createTerrainFeatures(): void {
    const groundTop = this.ground.y - this.ground.height / 2;
    const groundBottom = this.ground.y + this.ground.height / 2;

    const stairScale = 0.4;
    const stairWidth = 239 * stairScale;
    const stairHeight = 148 * stairScale;
    const stairX = 1698;
    const stairBottom = groundTop + 15;
    const stairs = this.add.image(stairX, stairBottom, "terrain", "staircase");

    stairs.setOrigin(0, 1);
    stairs.setScale(stairScale);
    stairs.setDepth(0);

    const stairStepCount = 4;
    const stairStepWidth = stairWidth / stairStepCount;
    const stairRise = stairHeight - 15;

    for (let index = 0; index < stairStepCount; index++) {
      const top = groundTop - stairRise * index / (stairStepCount - 1);
      const height = groundBottom - top;

      this.platforms.push(new Platform(
        this,
        stairX + stairStepWidth * (index + 0.5),
        top + height / 2,
        stairStepWidth + 1,
        height
      ));
    }

    const slopeScale = 0.45;
    const slopeWidth = 210 * slopeScale;
    const slopeHeight = 145 * slopeScale;
    const slopeBottom = groundTop + 25;
    const slopeStartX = 2260;
    const slopeRise = slopeHeight - 25;
    const slopeStepCount = 4;
    const slopeStepWidth = slopeWidth / slopeStepCount;

    const risingSlope = this.add.image(
      slopeStartX,
      slopeBottom,
      "terrain",
      "slope"
    );
    risingSlope.setOrigin(0, 1);
    risingSlope.setScale(slopeScale);
    risingSlope.setDepth(0);

    const fallingSlope = this.add.image(
      slopeStartX + slopeWidth,
      slopeBottom,
      "terrain",
      "slope"
    );
    fallingSlope.setOrigin(1, 1);
    fallingSlope.setScale(slopeScale);
    fallingSlope.setFlipX(true);
    fallingSlope.setDepth(0);

    for (let index = 0; index < slopeStepCount; index++) {
      const rise = slopeRise * index / (slopeStepCount - 1);
      const risingTop = groundTop - rise;
      const fallingTop = groundTop - slopeRise + rise;

      [risingTop, fallingTop].forEach((top, side) => {
        const height = groundBottom - top;
        const x = slopeStartX +
          side * slopeWidth +
          slopeStepWidth * (index + 0.5);

        this.platforms.push(new Platform(
          this,
          x,
          top + height / 2,
          slopeStepWidth + 1,
          height
        ));
      });
    }

    const cliffScale = 0.45;
    const cliffWidth = 137 * cliffScale;
    const cliffHeight = 250 * cliffScale;
    const cliffX = WORLD_WIDTH - 35;
    const cliff = this.add.image(
      cliffX,
      groundBottom,
      "terrain",
      "cliff"
    );

    cliff.setOrigin(0.5, 1);
    cliff.setScale(cliffScale);
    cliff.setDepth(0);
    this.platforms.push(new Platform(
      this,
      cliffX,
      groundBottom - cliffHeight / 2,
      cliffWidth,
      cliffHeight
    ));
  }

  private createPlayer() {
    this.player = new Player(this, 100, 200);
    this.player.setDepth(2);

    this.cameras.main.startFollow(this.player);
  }

  private createCollisions() {
    this.physics.add.collider(this.player, this.ground);

    this.platforms.forEach(platform => {
      this.physics.add.collider(this.player, platform);
    });
  }

  private createUI(): void {
    this.scale.canvas.tabIndex = 0;

    this.titleText = this.add.text(22, 18, "MY DEVELOPER JOURNEY", {
      fontSize: "20px",
      color: "#ffffff",
      stroke: "#173a42",
      strokeThickness: 3
    }).setScrollFactor(0).setDepth(20);

    this.hudText = this.add.text(
      22,
      48,
      `Milestones: 0/${journeyData.length}   |   Stars: 0`,
      {
      fontSize: "15px",
      color: "#ffffff",
      stroke: "#173a42",
      strokeThickness: 3
      }
    ).setScrollFactor(0).setDepth(20);

    this.checkpointText = this.add.text(22, 76, "Checkpoint: Starting point", {
      fontSize: "13px",
      color: "#ffffff",
      stroke: "#173a42",
      strokeThickness: 3
    }).setScrollFactor(0).setDepth(20);

    this.profileLinks = PROFILE_LINKS.map(link =>
      this.createProfileLink(link.label, link.url, 22, 104)
    );

    this.promptText = this.add.text(400, 555, "", {
      fontSize: "17px",
      color: "#ffffff",
      backgroundColor: "#173a42",
      padding: { x: 12, y: 7 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(20).setVisible(false);

    this.soundButton = this.add.text(778, 20, "♪ ON", {
      fontSize: "15px",
      color: "#ffffff",
      backgroundColor: "#173a42",
      padding: { x: 9, y: 6 }
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(20)
      .setInteractive({ useHandCursor: true });
    this.soundButton.on("pointerdown", () => this.toggleAudio());

    this.helpText = this.add.text(
      778,
      54,
      "Arrows: move   Up: jump   E: explore   P: pause   R: restart",
      {
      fontSize: "12px",
      color: "#ffffff",
      backgroundColor: "#173a42",
      padding: { x: 7, y: 5 }
      }
    ).setOrigin(1, 0).setScrollFactor(0).setDepth(20);

    const cheatForm = document.getElementById("cheat-form");
    const cheatInput = document.getElementById("cheat-input");
    const cheatStatus = document.getElementById("cheat-status");
    if (
      !(cheatForm instanceof HTMLFormElement) ||
      !(cheatInput instanceof HTMLInputElement) ||
      !cheatStatus
    ) {
      throw new Error("The cheat-code form is missing from the game page.");
    }

    this.cheatForm = cheatForm;
    this.cheatInputElement = cheatInput;
    this.cheatStatus = cheatStatus;
    this.cheatForm.addEventListener("submit", this.handleCheatSubmit);
    this.cheatForm.addEventListener("keydown", this.handleCheatFormKeydown);

    const cheatEffect = document.createElement("div");
    cheatEffect.id = "cheat-effect";
    cheatEffect.setAttribute("aria-hidden", "true");
    document.body.append(cheatEffect);
    this.cheatEffectElement = cheatEffect;
  }

  private handleCheatFormKeydown = (event: KeyboardEvent): void => {
    if (event.target === this.cheatInputElement) {
      event.stopPropagation();
    }
  };

  private handleCheatSubmit = (event: SubmitEvent): void => {
    event.preventDefault();
    const code = this.cheatInputElement.value.trim().toLowerCase();
    const effect = this.cheatCodes[code];
    this.cheatInputElement.value = "";
    this.scale.canvas.focus();

    if (!effect) {
      this.cheatStatus.textContent = "Code not recognized";
      return;
    }

    if (!this.started || this.completed || this.detailOverlay) {
      this.cheatStatus.textContent = "Start the game to use this code";
      return;
    }

    const emoji = {
      kanu: "❤️",
      rekha: "❤️",
      pardeep: "💪",
      kuhu: "😘"
    }[code];
    this.cheatStatus.textContent = `${code} activated! ${emoji}`;
    effect();
  };

  private handleResize(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const fontBoost = this.getUiFontBoost();

    this.cameras.main.setZoom(1);

    this.titleText.setText(width < 480 ? "MY JOURNEY" : "MY DEVELOPER JOURNEY");
    this.titleText.setStyle({ fontSize: `${Math.round(20 * fontBoost)}px` });
    this.hudText.setStyle({ fontSize: `${Math.round(15 * fontBoost)}px` });
    this.checkpointText.setStyle({ fontSize: `${Math.round(13 * fontBoost)}px` });
    this.titleText.setPosition(22, 18);
    this.hudText.setPosition(22, 48);
    this.checkpointText.setPosition(22, 76);

    const linkSpacing = width < 360 ? 70 : 92;
    this.profileLinks.forEach((link, index) => {
      link.setPosition(22 + index * linkSpacing, 104);
      link.setStyle({ fontSize: `${Math.round(13 * fontBoost)}px` });
    });

    this.soundButton
      .setPosition(width - 22, 18)
      .setStyle({ fontSize: `${Math.round(15 * fontBoost)}px` });
    this.helpText
      .setPosition(width - 22, 54)
      .setStyle({ fontSize: `${Math.round(12 * fontBoost)}px` })
      .setVisible(width >= 600);
    this.helpText.setText(
      width < 850
        ? "Arrows move | Up jump | E explore"
        : "Arrows: move   Up: jump   E: explore   P: pause   R: restart"
    );

    const touchY = height - 66;
    this.touchControlItems.forEach(({ background, label, control }) => {
      const x = control === "left"
        ? 44
        : control === "right"
          ? 116
          : width - 44;
      background.setPosition(x, touchY);
      label
        .setPosition(x, touchY)
        .setStyle({
          fontSize: `${Math.round((control === "jump" ? 12 : 24) * fontBoost)}px`
        });
    });

    this.promptText
      .setPosition(width / 2, height - (this.touchControlItems.length ? 132 : 36))
      .setStyle({ fontSize: `${Math.round(17 * fontBoost)}px` });

    if (this.activeScreen) {
      const activeScreen = this.activeScreen;
      this.showScreen(
        activeScreen.title,
        activeScreen.message,
        activeScreen.actionLabel,
        activeScreen.onAction,
        activeScreen.bodyFontSize
      );
    }

    if (this.activeJourney) {
      this.renderJourneyDetails(this.activeJourney);
    }
  }

  private getUiFontBoost(): number {
    return Math.max(1, 0.9 / Math.max(this.scale.displayScale.x, 0.1));
  }

  private createTouchControls(): void {
    if (!this.sys.game.device.input.touch) return;

    const addButton = (
      x: number,
      label: string,
      control: "left" | "right" | "jump"
    ) => {
      const background = this.add.circle(x, 520, 34, 0x173a42, 0.82)
        .setStrokeStyle(2, 0xa8e0a0)
        .setScrollFactor(0)
        .setDepth(25)
        .setInteractive();
      const text = this.add.text(x, 520, label, {
        fontSize: control === "jump" ? "12px" : "24px",
        color: "#ffffff"
      }).setOrigin(0.5).setScrollFactor(0).setDepth(26);

      background.on("pointerdown", () => {
        this.setTouchControl(control, true);
      });
      background.on("pointerup", () => {
        this.setTouchControl(control, false);
      });
      background.on("pointerout", () => {
        this.setTouchControl(control, false);
      });

      this.touchControlItems.push({ background, label: text, control });
      return [background, text];
    };

    addButton(62, "<", "left");
    addButton(142, ">", "right");
    addButton(738, "JUMP", "jump");

    this.input.on("pointerup", this.releaseTouchControls, this);
  }

  private setTouchControl(control: "left" | "right" | "jump", isDown: boolean): void {
    if (!this.player) return;

    this.touchControls[control] = isDown;
    this.player.setTouchControls(
      this.touchControls.left,
      this.touchControls.right,
      this.touchControls.jump
    );
  }

  private releaseTouchControls(): void {
    this.touchControls = { left: false, right: false, jump: false };
    this.player?.setTouchControls(false, false, false);
  }

  private createJourneyChapters(): void {
    const groundTop = this.ground.y - this.ground.height / 2;
    this.chapters = journeyData.map((data, index) => {
      const x = CHAPTER_POSITIONS[index];
      const signX = x + CHAPTER_SIGN_OFFSETS[index];
      const signY = groundTop - 56;
      const postTop = signY + 34;
      const postHeight = groundTop - postTop;

      this.add.rectangle(
        signX,
        postTop + postHeight / 2,
        7,
        postHeight,
        0x74431f
      ).setDepth(1.4);
      new JourneyChapter(this, signX, signY, data);

      return { data, x };
    });
  }

  private createCollectibles(): void {
    const locations = [650, 1140, 1805, 2300, 2800, 3460, 3960]
      .map((x, index) => ({ x, y: index % 2 === 0 ? 340 : 300 }));

    locations.forEach(location => {
      const star = this.add.star(location.x, location.y, 5, 7, 14, 0xffd75e);
      star.setStrokeStyle(2, 0xfff0a0);
      star.setDepth(2);
      this.physics.add.existing(star, true);
      this.physics.add.overlap(this.player, star, () => {
        if (!star.active) return;
        this.createStarBurst(star.x, star.y);
        star.destroy();
        this.collectedCount++;
        this.updateHud();
        this.playTone(880, 0.2, 0.045);
      });
    });
  }

  private createStarBurst(x: number, y: number): void {
    for (let index = 0; index < 8; index++) {
      const angle = index * Math.PI / 4;
      const particle = this.add.circle(x, y, 3, 0xffe88a).setDepth(3);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 32,
        y: y + Math.sin(angle) * 32,
        alpha: 0,
        scale: 0,
        duration: 360,
        ease: "Cubic.Out",
        onComplete: () => particle.destroy()
      });
    }
  }

  private openJourneyDetails(data: Journey): void {
    if (!this.started || this.paused || this.completed || this.detailOverlay) return;

    this.exploredChapters.add(data);
    this.updateHud();
    this.physics.world.pause();
    this.activeJourney = data;
    this.renderJourneyDetails(data);
    this.playTone(660, 0.15, 0.035);
  }

  private renderJourneyDetails(data: Journey): void {
    this.detailOverlay?.destroy();
    const width = this.scale.width;
    const height = this.scale.height;
    const panelWidth = Math.min(680, width - 24);
    const panelHeight = Math.min(500, height - 24);
    const centerX = width / 2;
    const centerY = height / 2;
    const panelLeft = centerX - panelWidth / 2;
    const panelTop = centerY - panelHeight / 2;
    const contentMargin = Math.min(32, panelWidth * 0.08);
    const contentX = panelLeft + contentMargin;
    const contentWidth = panelWidth - contentMargin * 2;
    const compact = width < 480;
    const fontBoost = this.getUiFontBoost();
    const titleSize = Math.round(
      (width < 360 ? 18 : compact ? 22 : 27) * fontBoost
    );
    const bodySize = Math.round(
      (width < 320 ? 11 : compact ? 13 : 16) * fontBoost
    );
    const highlightSize = Math.round(
      (width < 320 ? 10 : compact ? 12 : 15) * fontBoost
    );

    const shade = this.add.rectangle(
      centerX,
      centerY,
      width,
      height,
      0x081923,
      0.82
    ).setInteractive();
    const panel = this.add.rectangle(
      centerX,
      centerY,
      panelWidth,
      panelHeight,
      0x173a42,
      1
    );
    panel.setStrokeStyle(4, 0xc28a42);
    const title = this.add.text(centerX, panelTop + 38, data.title, {
      fontSize: `${titleSize}px`,
      color: "#ffffff",
      align: "center",
      wordWrap: { width: panelWidth - 32 }
    }).setOrigin(0.5);
    const period = this.add.text(centerX, panelTop + 78, data.period, {
      fontSize: `${compact ? 14 : 17}px`,
      color: "#a8e0a0"
    }).setOrigin(0.5);
    const description = this.add.text(
      contentX,
      panelTop + 112,
      data.description,
      {
      fontSize: `${bodySize}px`,
      color: "#e5f1e8",
      lineSpacing: 4,
      wordWrap: { width: contentWidth }
      }
    );
    const highlightsTitle = this.add.text(
      contentX,
      description.y + description.height + 14,
      "HIGHLIGHTS",
      {
        fontSize: `${compact ? 13 : 16}px`,
        color: "#ffd75e"
      }
    );
    const highlights = this.add.text(
      contentX,
      highlightsTitle.y + 25,
      data.highlights.map(item => `• ${item}`).join("\n"),
      {
        fontSize: `${highlightSize}px`,
        color: "#ffffff",
        lineSpacing: 4,
        wordWrap: { width: contentWidth }
      }
    );
    const technologyTitle = this.add.text(
      contentX,
      highlights.y + highlights.height + 14,
      "TECHNOLOGIES",
      {
        fontSize: `${compact ? 12 : 14}px`,
        color: "#ffd75e"
      }
    ).setVisible(data.technologies.length > 0);
    const technologyBadges: Phaser.GameObjects.Text[] = [];
    let badgeX = contentX;
    let badgeY = technologyTitle.y + 26;

    data.technologies.forEach(technology => {
      const badge = this.add.text(badgeX, badgeY, technology, {
        fontSize: `${compact ? 10 : 13}px`,
        color: "#e5f1e8",
        backgroundColor: "#285a55",
        padding: { x: 7, y: 5 }
      });

      if (badgeX + badge.width > panelLeft + panelWidth - contentMargin) {
        badgeY += compact ? 28 : 34;
        badgeX = contentX;
        badge.setPosition(badgeX, badgeY);
      }

      technologyBadges.push(badge);
      badgeX += badge.width + 8;
    });

    const close = this.add.text(
      centerX,
      panelTop + panelHeight - 27,
      width < 360 ? "E / Esc / close" : "E / Esc / click to close",
      {
      fontSize: `${compact ? 12 : 14}px`,
      color: "#ffffff",
      backgroundColor: "#285a55",
      padding: { x: 10, y: 6 }
      }
    ).setOrigin(0.5).setInteractive({ useHandCursor: true });
    close.on("pointerdown", () => this.closeJourneyDetails());

    this.detailOverlay = this.add.container(0, 0, [
      shade,
      panel,
      title,
      period,
      description,
      highlightsTitle,
      highlights,
      technologyTitle,
      ...technologyBadges,
      close
    ]);
    this.detailOverlay.setScrollFactor(0);
    this.detailOverlay.setDepth(100);
  }

  private closeJourneyDetails(): void {
    if (!this.detailOverlay) return;
    this.detailOverlay.destroy();
    this.detailOverlay = undefined;
    this.activeJourney = undefined;
    this.physics.world.resume();
  }

  private updateJourneyPrompt(): void {
    const nearby = this.chapters.find(({ x }) =>
      Math.abs(this.player.x - x) < 150 &&
      Math.abs(this.player.y - 400) < 220
    );

    this.promptText.setVisible(Boolean(nearby));
    if (nearby) {
      this.promptText.setText(`Press E to explore ${nearby.data.title}`);
    }
  }

  private handleInteractKey(): void {
    if (!this.started || this.completed) return;
    if (this.detailOverlay) {
      this.closeJourneyDetails();
      return;
    }
    if (this.paused) return;

    const nearby = this.chapters.find(({ x }) =>
      Math.abs(this.player.x - x) < 150 &&
      Math.abs(this.player.y - 400) < 220
    );
    if (nearby) this.openJourneyDetails(nearby.data);
  }

  private handlePauseKey(): void {
    if (!this.started || this.completed || this.detailOverlay) return;
    if (this.paused) {
      this.resumeGame();
    } else {
      this.pauseGame();
    }
  }

  private handleRestartKey(): void {
    this.scene.restart();
  }

  private handleCloseKey(): void {
    if (this.detailOverlay) {
      this.closeJourneyDetails();
    } else if (this.paused) {
      this.resumeGame();
    }
  }

  private handleStartKey(): void {
    if (!this.started) {
      this.startGame();
    } else if (this.paused) {
      this.resumeGame();
    }
  }

  private updateCheckpoints(): void {
    if (
      this.nextCheckpoint < this.chapters.length &&
      this.player.x > this.chapters[this.nextCheckpoint].x + 120
    ) {
      this.checkpointX = this.chapters[this.nextCheckpoint].x;
      this.nextCheckpoint++;
      this.playTone(523, 0.18, 0.035);
      this.updateHud();
    }

    if (this.player.y > WORLD_HEIGHT - 12) {
      this.player.setPosition(this.checkpointX, 200);
      this.player.setVelocity(0, 0);
    }
  }

  private updateHud(): void {
    this.hudText.setText(
      `Milestones: ${this.exploredChapters.size}/${journeyData.length}   |   Stars: ${this.collectedCount}`
    );
    this.checkpointText.setText(
      this.nextCheckpoint === 0
        ? "Checkpoint: Starting point"
        : `Checkpoint: ${this.nextCheckpoint}/${this.chapters.length}`
    );
  }

  private cleanupScene(): void {
    this.input.off("pointerup", this.releaseTouchControls, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.off("journey-interact", this.openJourneyDetails, this);
    this.events.off("player-jump", this.handlePlayerJump, this);

    const keyboard = this.input.keyboard;
    keyboard?.off("keydown-P", this.handlePauseKey, this);
    keyboard?.off("keydown-R", this.handleRestartKey, this);
    keyboard?.off("keydown-E", this.handleInteractKey, this);
    keyboard?.off("keydown-ESC", this.handleCloseKey, this);
    keyboard?.off("keydown-ENTER", this.handleStartKey, this);
    keyboard?.off("keydown-SPACE", this.handleStartKey, this);
    this.cheatForm?.removeEventListener("submit", this.handleCheatSubmit);
    this.cheatForm?.removeEventListener("keydown", this.handleCheatFormKeydown);
    if (this.cheatEffectTimeout !== undefined) {
      window.clearTimeout(this.cheatEffectTimeout);
      this.cheatEffectTimeout = undefined;
    }
    this.cheatEffectElement?.remove();

    this.backgroundMusic?.stop();
    this.backgroundMusic?.destroy();
    this.backgroundMusic = undefined;

    if (this.audioContext) {
      void this.audioContext.close();
      this.audioContext = undefined;
    }
  }

  private pauseGame(): void {
    this.paused = true;
    this.physics.world.pause();
    this.showScreen(
      "PAUSED",
      "Take a moment, then continue exploring.",
      "RESUME",
      () => this.resumeGame()
    );
  }

  private resumeGame(): void {
    this.paused = false;
    this.screenOverlay?.destroy();
    this.screenOverlay = undefined;
    this.activeScreen = undefined;
    this.physics.world.resume();
  }

  private finishGame(): void {
    if (this.completed) return;
    this.completed = true;
    this.physics.world.pause();
    this.showScreen(
      "JOURNEY COMPLETE",
      `You explored ${this.exploredChapters.size} milestones and collected ${this.collectedCount} stars.\n\nThanks for taking the time to explore my developer journey.`,
      "PLAY AGAIN",
      () => this.scene.restart()
    );
  }

  private addCompletionLinks(): void {
    if (!this.screenOverlay) return;
    const centerX = this.scale.width / 2;
    const linkY = this.scale.height / 2 + 163;
    const links = PROFILE_LINKS.map((link, index) =>
      this.createProfileLink(
        link.label,
        link.url,
        centerX - 112 + index * 96,
        linkY
      )
    );
    this.screenOverlay.add(links);
  }

  private createProfileLink(
    label: string,
    url: string,
    x: number,
    y: number
  ): Phaser.GameObjects.Text {
    const link = this.add.text(x, y, label, {
      fontSize: `${Math.round(13 * this.getUiFontBoost())}px`,
      color: "#e5f1e8",
      backgroundColor: "#285a55",
      padding: { x: 8, y: 5 }
    }).setScrollFactor(0).setDepth(21).setInteractive({ useHandCursor: true });

    link.on("pointerover", () => link.setStyle({ color: "#ffd75e" }));
    link.on("pointerout", () => link.setStyle({ color: "#e5f1e8" }));
    link.on("pointerdown", () => {
      window.open(url, "_blank", "noopener,noreferrer");
    });

    return link;
  }

  private startAmbientMusic(): void {
    if (!this.musicEnabled || !this.backgroundMusic) return;
    if (this.backgroundMusic.isPaused) {
      this.backgroundMusic.resume();
    } else if (!this.backgroundMusic.isPlaying) {
      this.backgroundMusic.play();
    }
  }

  private ensureAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }

    if (this.audioContext.state === "suspended") {
      void this.audioContext.resume();
    }

    return this.audioContext;
  }

  private playTone(frequency: number, duration: number, volume: number): void {
    if (!this.musicEnabled) return;

    const context = this.ensureAudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startTime = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  }

  private toggleAudio(): void {
    this.musicEnabled = !this.musicEnabled;
    this.soundButton.setText(this.musicEnabled ? "♪ ON" : "♪ OFF");

    if (!this.musicEnabled) {
      this.backgroundMusic?.pause();
      return;
    }

    this.startAmbientMusic();
  }

  private createBuildingFrames(): void {
    const texture = this.textures.get("buildings");
    const frames = [
      { name: "university", x: 60, y: 1, width: 906, height: 374 },
      { name: "internship-office", x: 1080, y: 16, width: 911, height: 363 },
      { name: "corporate-office", x: 45, y: 403, width: 913, height: 335 },
      { name: "current-office", x: 1082, y: 414, width: 909, height: 324 }
    ];

    frames.forEach(frame => {
      if (!texture.has(frame.name)) {
        texture.add(
          frame.name,
          0,
          frame.x,
          frame.y,
          frame.width,
          frame.height
        );
      }
    });
  }

  private createLandmarks(): void {
    const groundY = this.ground.y - this.ground.height / 2 + 12;
    const regions: Array<{
      x: number;
      label: string;
      frame?: string;
      isHome?: boolean;
    }> = [
      { x: CHAPTER_POSITIONS[0], label: "BHIWANI", isHome: true },
      { frame: "university", x: CHAPTER_POSITIONS[1], label: "10TH GRADE" },
      { frame: "university", x: CHAPTER_POSITIONS[2], label: "12TH GRADE" },
      { frame: "university", x: CHAPTER_POSITIONS[3], label: "UNIVERSITY" },
      { frame: "internship-office", x: CHAPTER_POSITIONS[4], label: "INTERNSHIP" },
      { frame: "corporate-office", x: CHAPTER_POSITIONS[5], label: "COGNIZANT" },
      { frame: "current-office", x: CHAPTER_POSITIONS[6], label: "PLANETSPARK" }
    ];

    regions.forEach(region => {
      const labelY = region.isHome
        ? groundY - 202
        : groundY - 132;

      if (region.isHome) {
        this.createBhiwaniHome(region.x, groundY);
      } else if (region.frame) {
        const building = this.add.image(
          region.x,
          groundY,
          "buildings",
          region.frame
        );
        building.setOrigin(0.5, 1);
        building.setScale(0.29);
        building.setDepth(-0.5);
      }

      this.add.text(region.x, labelY, region.label, {
        fontSize: "13px",
        color: "#ffffff",
        backgroundColor: "#173a42",
        padding: { x: 8, y: 5 }
      }).setOrigin(0.5).setDepth(2);
    });
  }

  private createBhiwaniHome(x: number, groundY: number): void {
    const home = this.add.graphics().setDepth(-0.5);
    const wallTop = groundY - 102;

    home.fillStyle(0x8d4e38, 1);
    home.fillRect(x - 92, wallTop, 184, 102);
    home.fillStyle(0xc18455, 1);
    home.fillTriangle(
      x - 108, wallTop + 2,
      x, wallTop - 78,
      x + 108, wallTop + 2
    );
    home.lineStyle(5, 0x55332d, 1);
    home.strokeTriangle(
      x - 108, wallTop + 2,
      x, wallTop - 78,
      x + 108, wallTop + 2
    );

    home.fillStyle(0x3c2a28, 1);
    home.fillRect(x - 30, groundY - 74, 60, 74);
    home.fillStyle(0x9bd9e8, 1);
    home.fillRect(x - 72, groundY - 79, 30, 30);
    home.fillRect(x + 42, groundY - 79, 30, 30);
    home.lineStyle(4, 0x55332d, 1);
    home.strokeRect(x - 72, groundY - 79, 30, 30);
    home.strokeRect(x + 42, groundY - 79, 30, 30);
    home.lineStyle(3, 0x55332d, 1);
    home.lineBetween(x - 57, groundY - 79, x - 57, groundY - 49);
    home.lineBetween(x - 72, groundY - 64, x - 42, groundY - 64);
    home.lineBetween(x + 57, groundY - 79, x + 57, groundY - 49);
    home.lineBetween(x + 42, groundY - 64, x + 72, groundY - 64);
    home.fillStyle(0x55332d, 1);
    home.fillRect(x + 48, wallTop - 54, 22, 44);
    home.fillStyle(0x8d4e38, 1);
    home.fillRect(x + 43, wallTop - 54, 32, 7);
    home.fillStyle(0xd6a15f, 1);
    home.fillCircle(x + 18, groundY - 38, 3);
  }

  private createKeys(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error("Keyboard input is unavailable in GameScene.");
    }

    keyboard.on("keydown-P", this.handlePauseKey, this);
    keyboard.on("keydown-R", this.handleRestartKey, this);
    keyboard.on("keydown-E", this.handleInteractKey, this);
    keyboard.on("keydown-ESC", this.handleCloseKey, this);
    keyboard.on("keydown-ENTER", this.handleStartKey, this);
    keyboard.on("keydown-SPACE", this.handleStartKey, this);
  }

  private createCheatHeart(color: number, tint: number): void {
    this.player.setTint(tint);
    this.time.delayedCall(3000, () => this.player.clearTint());

    const colorHex = `#${color.toString(16).padStart(6, "0")}`;
    this.showCheatEmoji("♥", colorHex);
  }

  private createCheatEmoji(emoji: string): void {
    this.showCheatEmoji(emoji);
  }

  private showCheatEmoji(emoji: string, color?: string): void {
    const canvasBounds = this.scale.canvas.getBoundingClientRect();
    const camera = this.cameras.main;
    const screenX = this.player.x - camera.scrollX + camera.x;
    const screenY = this.scale.height * 0.68;

    this.cheatEffectElement.textContent = emoji;
    this.cheatEffectElement.style.left =
      `${canvasBounds.left + screenX * canvasBounds.width / this.scale.width}px`;
    this.cheatEffectElement.style.top =
      `${canvasBounds.top + screenY * canvasBounds.height / this.scale.height}px`;
    this.cheatEffectElement.style.color = color || "";
    this.cheatEffectElement.classList.remove("is-visible");
    void this.cheatEffectElement.offsetWidth;
    this.cheatEffectElement.classList.add("is-visible");

    if (this.cheatEffectTimeout !== undefined) {
      window.clearTimeout(this.cheatEffectTimeout);
    }
    this.cheatEffectTimeout = window.setTimeout(() => {
      this.cheatEffectElement?.classList.remove("is-visible");
      this.cheatEffectTimeout = undefined;
    }, 8000);
  }

  private createStartScreen(): void {
    this.physics.world.pause();
    this.showScreen(
      "MY DEVELOPER JOURNEY",
      "Born: 1 June 2003 | Bhiwani\nFather: Pardeep Kumar Chauhan\nMother: Rekha Devi\n\nExplore my developer journey.\n\nMove: Arrows | Jump: Up | Explore: E",
      "START EXPLORING",
      () => this.startGame(),
      16
    );
  }

  private startGame(): void {
    this.started = true;
    this.screenOverlay?.destroy();
    this.screenOverlay = undefined;
    this.activeScreen = undefined;
    this.physics.world.resume();
    this.startAmbientMusic();
  }

  private showScreen(
    title: string,
    message: string,
    actionLabel: string,
    onAction: () => void,
    bodyFontSize = 19
  ): void {
    this.screenOverlay?.destroy();
    this.activeScreen = {
      title,
      message,
      actionLabel,
      onAction,
      bodyFontSize
    };

    const width = this.scale.width;
    const height = this.scale.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const panelWidth = Math.min(650, width - 32);
    const panelHeight = Math.min(390, height - 32);
    const compact = width < 480;
    const fontBoost = this.getUiFontBoost();
    const headingFontSize = Math.round((compact ? 22 : 30) * fontBoost);
    const contentWidth = panelWidth - (compact ? 48 : 100);
    const panelTop = centerY - panelHeight / 2;

    const shade = this.add.rectangle(centerX, centerY, width, height, 0x081923, 0.82)
      .setInteractive();
    const panel = this.add.rectangle(
      centerX,
      centerY,
      panelWidth,
      panelHeight,
      0x173a42,
      1
    );
    panel.setStrokeStyle(4, 0xc28a42);
    const heading = this.add.text(
      centerX,
      panelTop + (compact ? 54 : 70),
      title,
      {
      fontSize: `${headingFontSize}px`,
      color: "#ffffff",
      align: "center",
      wordWrap: { width: panelWidth - 32 }
      }
    ).setOrigin(0.5);
    const body = this.add.text(
      centerX,
      centerY - (compact ? 4 : 20),
      message,
      {
      fontSize: `${
        Math.round((compact ? Math.min(bodyFontSize, 14) : bodyFontSize) * fontBoost)
      }px`,
      color: "#e5f1e8",
      align: "center",
      lineSpacing: compact ? 4 : 8,
      wordWrap: { width: contentWidth }
      }
    ).setOrigin(0.5);
    const action = this.add.text(
      centerX,
      centerY + panelHeight * 0.33,
      actionLabel,
      {
      fontSize: `${Math.round((compact ? 16 : 20) * fontBoost)}px`,
      color: "#102b3a",
      backgroundColor: "#a8e0a0",
      padding: { x: compact ? 14 : 22, y: compact ? 8 : 12 }
      }
    ).setOrigin(0.5).setInteractive({ useHandCursor: true });

    action.on("pointerover", () => action.setStyle({ backgroundColor: "#d0f2b9" }));
    action.on("pointerout", () => action.setStyle({ backgroundColor: "#a8e0a0" }));
    action.on("pointerdown", onAction);
    this.screenOverlay = this.add.container(0, 0, [shade, panel, heading, body, action]);
    this.screenOverlay.setScrollFactor(0);
    this.screenOverlay.setDepth(100);
    if (title === "JOURNEY COMPLETE") {
      this.addCompletionLinks();
    }
  }


  private createEnvironmentProps(): void {
    const groundY = this.ground.y - this.ground.height / 2 + 2;
    const trees = [
      { key: "tree-1", x: 585 },
      { key: "tree-6", x: 2905 },
      { key: "tree-3", x: 4065 }
    ];

    trees.forEach(tree => {
      const image = this.add.image(tree.x, groundY, "props", tree.key);
      image.setOrigin(0.5, 1);
      image.setScale(0.3);
      image.setDepth(-0.75);
    });
  }

  private createPropFrames(): void {
    const texture = this.textures.get("props");

    const decorations = [
      { name: "tree-1", x: 11, y: 12, w: 273, h: 266 },
      { name: "tree-2", x: 300, y: 10, w: 319, h: 269 },
      { name: "tree-3", x: 633, y: 9, w: 246, h: 276 },
      { name: "tree-4", x: 892, y: 9, w: 255, h: 279 },
      { name: "tree-5", x: 1155, y: 30, w: 206, h: 258 },
      { name: "tree-6", x: 1368, y: 16, w: 168, h: 290 },

      { name: "bush-1", x: 752, y: 328, w: 122, h: 107 },
      { name: "bush-2", x: 885, y: 324, w: 135, h: 108 },
      { name: "bush-3", x: 1032, y: 365, w: 104, h: 67 },

      { name: "flowers-white", x: 5, y: 450, w: 105, h: 100 },
      { name: "flowers-yellow", x: 115, y: 450, w: 110, h: 100 },
      { name: "flowers-pink", x: 225, y: 450, w: 110, h: 100 },
      { name: "flowers-purple", x: 340, y: 450, w: 110, h: 100 },
      { name: "flowers-blue", x: 455, y: 450, w: 100, h: 100 },

      { name: "rock-small", x: 9, y: 588, w: 45, h: 37 },
      { name: "rock-cluster", x: 507, y: 539, w: 153, h: 107 },
      { name: "rock-cluster-2", x: 679, y: 548, w: 163, h: 95 },
      { name: "mushroom-red", x: 1069, y: 560, w: 80, h: 90 },
      { name: "grass-patch", x: 7, y: 935, w: 241, h: 66 },
      { name: "signpost", x: 9, y: 649, w: 103, h: 106 },
      { name: "wooden-crate", x: 1303, y: 647, w: 233, h: 113 },
      { name: "fence", x: 731, y: 785, w: 232, h: 102 },
      { name: "lantern", x: 17, y: 768, w: 55, h: 144 }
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
    const groundY = this.ground.y - this.ground.height / 2 + 2;
    const decorations = [
      { key: "flowers-white", x: 1190 },
      { key: "flowers-purple", x: 2380 },
      { key: "flowers-blue", x: 3520 }
    ];

    decorations.forEach(prop => {
      const image = this.add.image(
        prop.x,
        groundY,
        "props",
        prop.key
      );

      image.setOrigin(0.5, 1);
      image.setScale(0.4);
      image.setDepth(1);
    });
  }


  private createTerrainFrames(): void {
    const texture = this.textures.get("terrain");

    if (!texture.has("ground-repeat")) {
      texture.add("ground-repeat", 0, 55, 38, 285, 105);
    }

    if (!texture.has("platform-piece")) {
      texture.add("platform-piece", 0, 541, 41, 228, 102);
    }

    if (!texture.has("staircase")) {
      texture.add("staircase", 0, 1271, 431, 239, 148);
    }

    if (!texture.has("slope")) {
      texture.add("slope", 0, 526, 434, 210, 145);
    }

    if (!texture.has("cliff")) {
      texture.add("cliff", 0, 27, 431, 137, 250);
    }
  }

  update() {
    if (!this.started || this.detailOverlay || this.paused || this.completed) return;

    this.player.update();
    this.updateJourneyPrompt();
    this.updateCheckpoints();

    if (this.player.x >= WORLD_WIDTH - 80) {
      if (this.exploredChapters.size === journeyData.length) {
        this.finishGame();
      } else {
        this.promptText
          .setText(`Explore all ${journeyData.length} milestones before finishing`)
          .setVisible(true);
      }
    }
  }
}

export default GameScene;
