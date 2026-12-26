import * as Phaser from 'phaser';
import { Button } from '../comp/Button';
import { Tool } from '../comp/tool';
import { Astronaut } from '../comp/astronaut';
import { Alien, ALIEN_SPEED } from '../comp/alien';
import { Oxygen } from '../comp/oxygen';
import { playButtonSound, playSfx, SFX, startMusic, stopMusic, toggleMusic, toggleSound } from '../core/audio';
import type { TextureKey } from '../core/assets';
import { playCutscene } from '../core/cutscene';
import { getGameState } from '../core/gameState';
import { type AstronautConfig, cutsceneKey, getAstronaut } from '../data/astronauts';
import { FINAL_LEVEL, getLevel, type LevelConfig, levelKeys, TOOLS, type ToolName } from '../data/levels';
import { SCENES } from './keys';

/** Tile index of the collectible elements in the level tilemaps */
const ELEMENT_TILE = 40;
/** The original game logic was tuned for 60 updates per second */
const FRAME_MS = 1000 / 60;

const DEPTH_TOOLBAR = 10;
const DEPTH_HUD = 11;
const DEPTH_PAUSE_MENU = 50;

/** frames in the tools sprite sheet, and the slot in the toolbar that shows whether a tool was collected */
const TOOL_SPRITES: Record<ToolName, { frame: number; slotFrame: number; slotX: number }> = {
    pliers: { frame: 1, slotFrame: 0, slotX: 690 },
    wrench: { frame: 5, slotFrame: 4, slotX: 720 },
    screwdriver: { frame: 3, slotFrame: 2, slotX: 755 }
};

type ArcadeObject =
    | Phaser.Types.Physics.Arcade.GameObjectWithBody
    | Phaser.Physics.Arcade.Body
    | Phaser.Physics.Arcade.StaticBody
    | Phaser.Tilemaps.Tile;

/** only set when the scene restarts itself for a new level or a retry */
interface PlayData {
    levelNumber?: number;
    lifeCounter?: number;
    score?: number;
}

/*
 * Play scene - where the main action happens.
 * Levels, Player, Collectables and Enemy interactions are happening here.
 * Every level (and every retry of a level) is a fresh restart of this scene.
 */
export default class Play extends Phaser.Scene {
    astronautConfig: AstronautConfig;

    levelNumber: number;
    level: LevelConfig;
    lifeCounter: number;
    /** score when the level started - restored when the level is retried */
    oldScore: number;
    score: number;

    cursors: Phaser.Types.Input.Keyboard.CursorKeys;

    map: Phaser.Tilemaps.Tilemap;
    layer: Phaser.Tilemaps.TilemapLayer;
    background1: Phaser.GameObjects.Image;
    background2: Phaser.GameObjects.Image;
    background3: Phaser.GameObjects.Image;

    astronaut: Astronaut;
    rocket: Phaser.Physics.Arcade.Sprite;
    wall: Phaser.Physics.Arcade.Sprite;
    alienGroup: Phaser.GameObjects.Group;
    toolGroup: Phaser.GameObjects.Group;
    oxygenGroup: Phaser.GameObjects.Group;
    /** HUD placeholder icon for each collectible tool */
    toolSlots: Map<Tool, { icon: Phaser.GameObjects.Image; x: number }>;
    toolsCollected: number;

    scoreText: Phaser.GameObjects.Text;
    oxygenTank: Phaser.GameObjects.Sprite;
    oxygenCounter: number;
    life?: Phaser.GameObjects.Sprite;
    lifeTimer: number;

    /** oxygen countdown */
    timer?: Phaser.Time.TimerEvent;
    /** delay between the rocket launch and the cutscene */
    timer2?: Phaser.Time.TimerEvent;

    cutScene?: Phaser.GameObjects.Video;
    videoOn: boolean;
    levelEnding: boolean;
    fallen: boolean;
    rocketLaunched: boolean;

    pauseMenuActive: boolean;
    isPaused: boolean;
    pauseMenu?: Phaser.GameObjects.Container;
    musicControl: Button;
    soundControl: Button;

    constructor() {
        super({ key: SCENES.play });
    }

    init(data: PlayData) {
        const { astronaut } = getGameState(this);
        if (astronaut === undefined) {
            throw new Error('No astronaut selected');
        }
        this.astronautConfig = getAstronaut(astronaut);
        this.levelNumber = data.levelNumber ?? 1;
        this.level = getLevel(this.levelNumber);
        this.lifeCounter = data.lifeCounter ?? 3;
        this.oldScore = data.score ?? 0;
    }

    create() {
        /* the clock is not reset when a scene restarts - it might still be paused from the pause menu */
        this.time.paused = false;

        this.score = this.oldScore;
        this.toolsCollected = 0;
        this.lifeTimer = 0;
        this.fallen = false;
        this.rocketLaunched = false;
        this.videoOn = false;
        this.levelEnding = false;
        this.isPaused = false;
        this.pauseMenuActive = false;
        this.pauseMenu = undefined;
        this.cutScene = undefined;
        this.timer = undefined;
        this.timer2 = undefined;
        this.life = undefined;

        this.cursors = this.input.keyboard!.createCursorKeys();
        /* Space - either open the pause menu or skip the cutscene */
        this.input.keyboard!.addCapture('SPACE');
        this.input.keyboard!.on('keydown-SPACE', () => this.onSpace());

        /* prevents the pause menu from opening right after a cutscene was skipped */
        this.time.delayedCall(300, () => {
            this.pauseMenuActive = true;
        });

        startMusic(this);

        this.createLevel();
        this.createColliders();
    }

    createLevel() {
        const keys = levelKeys(this.levelNumber);

        /* backgrounds, moved with a parallax effect while walking */
        const [back, middle, front] = keys.backgrounds;
        this.background3 = this.add.image(0, 0, back).setOrigin(0, 0);
        this.background2 = this.add.image(0, 0, middle).setOrigin(0, 0);
        this.background1 = this.add.image(-15, 0, front).setOrigin(0, 0);

        this.map = this.make.tilemap({ key: keys.tilemap });
        const tileset = this.map.addTilesetImage(keys.tileset)!;
        const groundTileset = this.map.addTilesetImage(keys.groundTileset)!;
        /* a plain TilemapLayer - only createLayer(..., gpu = true) returns a TilemapGPULayer */
        this.layer = this.map.createLayer('Kachelebene 1', [tileset, groundTileset]) as Phaser.Tilemaps.TilemapLayer;

        /* platforms: only collide from above, so it is possible to jump on them from beneath */
        this.map.setCollisionBetween(1, 39, true, true, this.layer);
        this.map.forEachTile(
            (t: Phaser.Tilemaps.Tile) => {
                t.collideDown = false;
                t.collideLeft = false;
                t.collideRight = false;
            },
            this,
            0,
            0,
            this.map.width,
            this.map.height,
            { isColliding: true },
            this.layer
        );
        /* ground: collides on all sides */
        this.map.setCollision(41, true, true, this.layer);

        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

        /* collectible tools, and their placeholder icons in the toolbar */
        this.toolGroup = this.add.group();
        this.toolSlots = new Map();
        for (const name of TOOLS) {
            const { frame, slotFrame, slotX } = TOOL_SPRITES[name];
            const [x, y] = this.level.tools[name];
            const tool = new Tool(this, x, y, frame);
            this.toolGroup.add(tool);
            this.toolSlots.set(tool, { icon: this.addHudImage(slotX, 10, 'tools', slotFrame), x: slotX });
        }

        /* rocket at the end of the level */
        this.rocket = this.physics.add.sprite(this.level.rocketX, 69, this.astronautConfig.rocketKey, 0);
        this.rocket.setOrigin(0, 0);
        const rocketBody = this.rocket.body as Phaser.Physics.Arcade.Body;
        rocketBody.updateFromGameObject();
        rocketBody.allowGravity = false;
        rocketBody.immovable = true;

        /* astronaut */
        const charKey = this.astronautConfig.spriteKey;
        this.astronaut = new Astronaut(this, 100, 440, charKey);
        if (!this.anims.exists(`${charKey}-walk`)) {
            /* the Phaser CE version defined these with 26fps, but always played them with 6fps (walk) and 12fps (jump) */
            this.anims.create({
                key: `${charKey}-walk`,
                frames: this.anims.generateFrameNumbers(charKey, { start: 1, end: 5 }),
                frameRate: 6,
                repeat: -1
            });
            this.anims.create({
                key: `${charKey}-jump`,
                frames: this.anims.generateFrameNumbers(charKey, { start: 6, end: 23 }),
                frameRate: 12,
                repeat: -1
            });
            this.anims.create({
                key: `${charKey}-stop`,
                frames: this.anims.generateFrameNumbers(charKey, { frames: [0] }),
                frameRate: 6,
                repeat: -1
            });
        }
        this.cameras.main.startFollow(this.astronaut);

        /* score */
        this.addHudImage(9, 10, 'elementScore');
        this.scoreText = this.add
            .text(45, 12, String(this.score), {
                fontFamily: 'Raleway',
                fontSize: '30px',
                color: '#ffffff'
            })
            .setScrollFactor(0)
            .setDepth(DEPTH_HUD);

        /* invisible wall, so the astronaut can't walk out of the level on the left side */
        this.wall = this.physics.add.sprite(-10, 0, 'invisWall').setOrigin(0, 0);
        const wallBody = this.wall.body as Phaser.Physics.Arcade.Body;
        wallBody.updateFromGameObject();
        wallBody.allowGravity = false;
        wallBody.immovable = true;

        /* aliens */
        if (!this.anims.exists('alien-walk')) {
            this.anims.create({
                key: 'alien-walk',
                frames: this.anims.generateFrameNumbers('alien', { start: 0, end: 7 }),
                frameRate: 7,
                repeat: -1
            });
            this.anims.create({
                key: 'alien-stop',
                frames: this.anims.generateFrameNumbers('alien', { frames: [0] }),
                frameRate: 7,
                repeat: -1
            });
        }
        this.alienGroup = this.add.group();
        for (const [x, y, distance] of this.level.aliens) {
            const alien = new Alien(this, x, y, distance);
            alien.anims.play('alien-walk');
            this.alienGroup.add(alien);
        }

        /* oxygen bottles */
        this.oxygenGroup = this.add.group();
        for (const [x, y] of this.level.oxygen) {
            this.oxygenGroup.add(new Oxygen(this, x, y));
        }

        /* oxygen tank display */
        if (!this.anims.exists('tank-blink-3')) {
            for (let i = 1; i <= 3; i++) {
                this.anims.create({
                    key: `tank-blink-${i}`,
                    frames: this.anims.generateFrameNumbers('tank', { frames: [i, 0] }),
                    frameRate: 5,
                    repeat: -1
                });
            }
        }
        this.oxygenTank = this.add.sprite(750, 510, 'tank').setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_HUD);
        this.refillOxygen();

        /* toolbar and life counter */
        this.add.image(0, 0, 'toolbar').setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_TOOLBAR);
        this.showLife(this.lifeCounter);
    }

    createColliders() {
        this.physics.add.collider(this.astronaut, this.layer);
        this.physics.add.collider(this.astronaut, this.wall);
        this.physics.add.collider(this.alienGroup, this.layer);
        this.physics.add.collider(this.rocket, this.layer);
        this.physics.add.collider(this.astronaut, this.rocket, () => this.hitFinish());
        this.physics.add.overlap(this.astronaut, this.alienGroup, () => this.collideWithAlien());
        this.physics.add.overlap(this.astronaut, this.toolGroup, (_a, tool) => this.collectTool(tool as Tool));
        this.physics.add.overlap(this.astronaut, this.oxygenGroup, (_a, bottle) =>
            this.collectOxygen(bottle as Oxygen)
        );
        /* elements are non-colliding tiles, a collider would never see them */
        this.physics.add.overlap(
            this.astronaut,
            this.layer,
            (_a, tile) => this.collectElement(tile as Phaser.Tilemaps.Tile),
            (_a: ArcadeObject, tile: ArcadeObject) => (tile as Phaser.Tilemaps.Tile).index === ELEMENT_TILE
        );
    }

    addHudImage(x: number, y: number, key: TextureKey, frame?: number): Phaser.GameObjects.Image {
        return this.add.image(x, y, key, frame).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_HUD);
    }

    /* reload the scene, either with the next level or to retry the current one */
    loadLevel(mode: 'next' | 'restart') {
        this.scene.restart({
            levelNumber: this.levelNumber,
            lifeCounter: this.lifeCounter,
            score: mode === 'restart' ? this.oldScore : this.score
        } satisfies PlayData);
    }

    /* full tank, counting down again */
    refillOxygen() {
        this.timer?.remove(false);
        this.oxygenTank.anims.stop();
        this.oxygenCounter = 9;
        this.oxygenTank.setFrame(this.oxygenCounter);
        this.oxygenCounter -= 1;
        this.timer = this.time.addEvent({
            delay: this.level.oxygenInterval,
            callback: this.changeDisplay,
            callbackScope: this,
            loop: true
        });
    }

    /* change the sprite for the oxygen counter */
    changeDisplay() {
        if (this.oxygenCounter > 3) {
            this.oxygenTank.setFrame(this.oxygenCounter);
            this.oxygenCounter -= 1;
        } else if (this.oxygenCounter > 0) {
            this.oxygenTank.anims.play(`tank-blink-${this.oxygenCounter}`);
            this.oxygenCounter -= 1;
        } else {
            /* out of oxygen */
            this.timer?.remove(false);
            this.oxygenTank.anims.stop();
            this.oxygenTank.setFrame(0);
            this.lifeCounter -= 1;
            playSfx(this, SFX.loseLife);
            if (!this.checkLifeCounter()) {
                this.loadLevel('restart');
            }
        }
    }

    /* returns true (and ends the game) if the player has no lives left */
    checkLifeCounter(): boolean {
        if (this.lifeCounter > 0) {
            return false;
        }
        playSfx(this, SFX.gameOver);
        this.scene.start(SCENES.gameOver);
        return true;
    }

    collectElement(tile: Phaser.Tilemaps.Tile) {
        this.layer.removeTileAt(tile.x, tile.y);
        playSfx(this, SFX.collectElement);
        this.score += 5;
        this.scoreText.setText(String(this.score));
        /* if all elements of a level are collected, the astronaut may get a bonus life */
        this.astronaut.collected++;
    }

    collectOxygen(oxygenBottle: Oxygen) {
        oxygenBottle.disableBody(true, true);
        playSfx(this, SFX.collectOxygen);
        this.refillOxygen();
    }

    collectTool(tool: Tool) {
        const slot = this.toolSlots.get(tool);
        if (!slot) return;
        tool.disableBody(true, true);
        playSfx(this, SFX.collectTool);
        slot.icon.destroy();
        this.addHudImage(slot.x, 10, 'tools', Number(tool.frame.name));
        this.toolsCollected += 1;
    }

    collideWithAlien() {
        if (this.time.now > this.lifeTimer) {
            this.lifeCounter -= 1;
            playSfx(this, SFX.collideWithAlien);
            this.showLife(this.lifeCounter);
            this.lifeTimer = this.time.now + 1000;
            this.checkLifeCounter();
        }
    }

    /* astronaut touches the rocket - level is finished if all tools have been collected */
    hitFinish() {
        if (this.toolsCollected !== TOOLS.length || this.rocketLaunched) {
            return;
        }
        this.rocketLaunched = true;
        this.astronaut.disableBody(true, true);
        this.timer?.remove(false);
        playSfx(this, SFX.completeLevel);

        const rocketBody = this.rocket.body as Phaser.Physics.Arcade.Body;
        rocketBody.immovable = false;
        rocketBody.velocity.y = -150;
        this.rocket.setFrame(1);

        this.score += 25;
        this.scoreText.setText(String(this.score));

        if (this.astronaut.collected === this.level.elements && this.lifeCounter < 3) {
            this.lifeCounter += 1;
            this.showLife(this.lifeCounter);
        }

        this.timer2 = this.time.delayedCall(3500, this.playVideo, [], this);
    }

    /* play the cutscene between levels, or go to the bonus level after the last one */
    playVideo() {
        stopMusic(this);
        this.closePauseMenu();
        this.pauseMenuActive = false;

        if (this.levelNumber < FINAL_LEVEL) {
            this.videoOn = true;
            const key = cutsceneKey(this.astronautConfig, this.levelNumber);
            this.cutScene = playCutscene(this, key, () => this.endLevel());
        } else {
            /* award points for remaining lives */
            this.score += 50 * this.lifeCounter;
            this.scene.start(SCENES.bonus, { score: this.score });
        }
    }

    /* go to the next level */
    endLevel() {
        if (this.levelEnding) return;
        this.levelEnding = true;
        this.videoOn = false;
        this.cutScene?.stop();
        this.levelNumber += 1;
        this.loadLevel('next');
    }

    showLife(lifeCounter: number) {
        if (!this.life) {
            this.life = this.add.sprite(375.5, 6, 'lifeCounter').setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_HUD);
        }
        const visible = lifeCounter >= 0 && lifeCounter <= 3;
        this.life.setVisible(visible);
        if (visible) {
            this.life.setFrame(3 - lifeCounter);
        }
    }

    /* ---------- pause menu ---------- */

    openPauseMenu() {
        this.isPaused = true;
        this.pauseMenuActive = false;
        this.physics.pause();
        this.time.paused = true;
        this.astronaut.anims.play(`${this.astronautConfig.spriteKey}-stop`, true);
        for (const enemy of this.alienGroup.getChildren() as Alien[]) {
            enemy.anims.play('alien-stop');
        }

        /* children are positioned relative to the center of the menu */
        const menu = this.add.container(400, 300).setDepth(DEPTH_PAUSE_MENU);
        menu.add(this.add.image(0, 0, 'pauseBackground'));

        this.musicControl = new Button(
            this,
            75,
            -165,
            getGameState(this).musicOn ? 1 : 0,
            () => this.changeMusicOnPauseMenu(),
            'controlSound'
        );
        this.soundControl = new Button(
            this,
            -20,
            -70,
            getGameState(this).soundOn ? 1 : 0,
            () => this.changeSoundOnPauseMenu(),
            'controlSound'
        );
        menu.add([
            this.musicControl.getButton(),
            this.soundControl.getButton(),
            this.createMenuButton(-300, 180, 'restartButton', () => this.restart()),
            this.createMenuButton(-50, 180, 'continueButton', () => this.continueGame()),
            this.createMenuButton(210, 185, 'quitButton', () => this.quitGame())
        ]);
        /*
         * Input hit tests use each child's own scroll factor, so it has to be set on the children too.
         * Not via setScrollFactor(0, 0, true): Phaser's SetAll skips children whose scrollFactor is still the prototype default.
         */
        menu.setScrollFactor(0);
        for (const child of menu.list as Phaser.GameObjects.Image[]) {
            child.setScrollFactor(0);
        }

        this.pauseMenu = menu;
    }

    createMenuButton(x: number, y: number, key: string, cb: () => void): Phaser.GameObjects.Image {
        const button = this.add.image(x, y, key, 0).setOrigin(0, 0).setInteractive({ useHandCursor: true });
        button.on('pointerover', () => button.setFrame(1));
        button.on('pointerout', () => button.setFrame(0));
        button.on('pointerdown', cb);
        return button;
    }

    closePauseMenu() {
        if (!this.pauseMenu) return;
        this.pauseMenu.destroy();
        this.pauseMenu = undefined;
        this.physics.resume();
        this.time.paused = false;
        this.isPaused = false;
    }

    continueGame() {
        this.closePauseMenu();
        this.pauseMenuActive = true;
    }

    restart() {
        this.lifeCounter = 3;
        this.loadLevel('restart');
    }

    quitGame() {
        this.scene.start(SCENES.intro);
    }

    changeMusicOnPauseMenu() {
        playButtonSound(this);
        this.musicControl.setCurrentFrame(toggleMusic(this) ? 1 : 0);
    }

    changeSoundOnPauseMenu() {
        this.soundControl.setCurrentFrame(toggleSound(this) ? 1 : 0);
        playButtonSound(this);
    }

    /* ---------- game loop ---------- */

    onSpace() {
        if (this.pauseMenuActive) {
            this.openPauseMenu();
        } else if (this.videoOn) {
            this.endLevel();
        }
    }

    update(_time: number, delta: number) {
        if (this.isPaused || this.levelEnding) {
            return;
        }

        /* scale per-frame movement so it behaves like the original at any refresh rate */
        const step = delta / FRAME_MS;

        if (this.astronaut.active) {
            this.moveAstronaut(step);
        }
        this.moveAliens(step);

        /* astronaut fell into a pit */
        const astronautBody = this.astronaut.body as Phaser.Physics.Arcade.Body;
        if (astronautBody.y > 600 && !this.fallen) {
            this.fallen = true;
            this.lifeCounter -= 1;
            playSfx(this, SFX.loseLife);
            this.showLife(this.lifeCounter);
            if (!this.checkLifeCounter()) {
                this.loadLevel('restart');
            }
        }
    }

    moveAstronaut(step: number) {
        const body = this.astronaut.body as Phaser.Physics.Arcade.Body;
        const charKey = this.astronautConfig.spriteKey;

        if (this.cursors.left.isDown) {
            /* astronaut going left, backgrounds moving right */
            body.velocity.x = -175;
            this.astronaut.setFlipX(true);
            if (body.onFloor()) {
                this.astronaut.anims.play(`${charKey}-walk`, true);
            }
            if (body.x > 50) {
                this.background2.x += 0.25 * step;
                this.background1.x += 0.3 * step;
            }
        } else if (this.cursors.right.isDown) {
            /* astronaut going right, backgrounds moving left */
            body.velocity.x = 175;
            this.astronaut.setFlipX(false);
            if (body.onFloor()) {
                this.astronaut.anims.play(`${charKey}-walk`, true);
            }
            if (body.x < this.level.parallaxLimit) {
                this.background2.x -= 0.25 * step;
                this.background1.x -= 0.3 * step;
            }
        } else {
            body.velocity.x = 0;
            /* only on the ground, so the jump animation is not interrupted */
            if (body.onFloor()) {
                this.astronaut.anims.play(`${charKey}-stop`, true);
            }
        }

        if (this.cursors.up.isDown) {
            this.astronaut.anims.play(`${charKey}-jump`, true);
            if (body.onFloor()) {
                body.velocity.y = -700;
            }
        }
    }

    /*
     * Aliens walk back and forth. If the astronaut is within their walking distance but
     * behind them, they turn around after a short delay.
     */
    moveAliens(step: number) {
        const astronautX = (this.astronaut.body as Phaser.Physics.Arcade.Body).x;

        for (const enemy of this.alienGroup.getChildren() as Alien[]) {
            const enemyBody = enemy.body as Phaser.Physics.Arcade.Body;
            enemy.anims.play('alien-walk', true);

            enemy.pathCounter += step;

            /* enemy is at its turning point */
            if (enemy.pathCounter >= enemy.distance) {
                enemy.pathCounter = 0;
                enemy.turnAround();
            }

            if (enemy.facingRight && astronautX > enemyBody.x - enemy.pathCounter && astronautX < enemyBody.x) {
                /* facing right, astronaut is behind on the left */
                if (!enemy.timerLSet) {
                    enemy.turnLTimer = this.time.now + 100;
                    enemy.timerLSet = true;
                }
                if (this.time.now > enemy.turnLTimer) {
                    enemy.turnAround();
                    enemy.pathCounter = enemy.distance - enemy.pathCounter;
                    enemy.timerLSet = false;
                }
            } else if (!enemy.facingRight && astronautX < enemyBody.x + enemy.pathCounter && astronautX > enemyBody.x) {
                /* facing left, astronaut is behind on the right */
                if (!enemy.timerRSet) {
                    enemy.turnRTimer = this.time.now + 100;
                    enemy.timerRSet = true;
                }
                if (this.time.now > enemy.turnRTimer) {
                    enemy.turnAround();
                    enemy.pathCounter = enemy.distance - enemy.pathCounter;
                    enemy.timerRSet = false;
                }
            }

            /* set every frame - a tile collision would otherwise leave the alien standing still */
            enemyBody.velocity.x = enemy.facingRight ? ALIEN_SPEED : -ALIEN_SPEED;
        }
    }
}
