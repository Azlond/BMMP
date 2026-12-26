import * as Phaser from 'phaser';
import { Button } from '../comp/Button';
import { toolLocations, Tools } from '../comp/tools';
import { amountElements, charNames, Astronaut } from '../comp/astronaut';
import { aliens, Alien, ALIEN_SPEED } from '../comp/alien';
import { oxygens, Oxygen } from '../comp/oxygen';
import { playCutscene } from '../comp/cutscene';

/** Tile index of the collectible elements in the level tilemaps */
const ELEMENT_TILE = 40;
/** The original game logic was tuned for 60 updates per second */
const FRAME_MS = 1000 / 60;

const DEPTH_TOOLBAR = 10;
const DEPTH_HUD = 11;
const DEPTH_PAUSE_MENU = 50;

type ArcadeObject =
    | Phaser.Types.Physics.Arcade.GameObjectWithBody
    | Phaser.Physics.Arcade.Body
    | Phaser.Physics.Arcade.StaticBody
    | Phaser.Tilemaps.Tile;

interface PlayData {
    playerConfig: PlayerConfig;
    media: Media;
    activeAstronaut: number;
    /** The following are only set when the scene restarts itself for a new level or a retry */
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
    playerConfig: PlayerConfig;
    media: Media;
    activeAstronaut: number;

    levelNumber: number;
    finalLevel = 4;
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
    toolSlots: Map<Tools, { icon: Phaser.GameObjects.Image; x: number }>;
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
        super({ key: 'play' });
    }

    init(data: PlayData) {
        this.playerConfig = data.playerConfig;
        this.media = data.media;
        this.activeAstronaut = data.activeAstronaut;
        this.levelNumber = data.levelNumber ?? 1;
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

        if (this.playerConfig.sound.musicOn && !this.media.backgroundMusic.isPlaying) {
            this.media.backgroundMusic.play({ loop: true });
        }

        this.createLevel();
        this.createColliders();
    }

    createLevel() {
        const level = `level${this.levelNumber}`;

        /* backgrounds, moved with a parallax effect while walking */
        this.background3 = this.add.image(0, 0, `${level}background3`).setOrigin(0, 0);
        this.background2 = this.add.image(0, 0, `${level}background2`).setOrigin(0, 0);
        this.background1 = this.add.image(-15, 0, `${level}background1`).setOrigin(0, 0);

        /* tilemap - the tileset names need to match the ones used in the Tiled JSON and Loading.ts */
        this.map = this.make.tilemap({ key: level });
        const tileset = this.map.addTilesetImage(`${level}_tilemap`, `${level}_tilemap`)!;
        const groundTileset = this.map.addTilesetImage(`${level}_tilemap_ground`, `${level}_tilemap_ground`)!;
        this.layer = this.map.createLayer(
            'Kachelebene 1',
            [tileset, groundTileset],
            0,
            0
        ) as Phaser.Tilemaps.TilemapLayer;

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

        /* tool placeholder icons in the toolbar */
        const pliersSlot = this.addHudImage(690, 10, 'tools', 0);
        const wrenchSlot = this.addHudImage(720, 10, 'tools', 4);
        const screwdriverSlot = this.addHudImage(755, 10, 'tools', 2);

        /* collectible tools */
        const pliers = new Tools(this, toolLocations[`${level}PliersX`], toolLocations[`${level}PliersY`], 1);
        const wrench = new Tools(this, toolLocations[`${level}WrenchX`], toolLocations[`${level}WrenchY`], 5);
        const screwdriver = new Tools(this, toolLocations[`${level}ScrewX`], toolLocations[`${level}ScrewY`], 3);
        this.toolGroup = this.add.group([pliers, wrench, screwdriver]);
        this.toolSlots = new Map([
            [pliers, { icon: pliersSlot, x: 690 }],
            [wrench, { icon: wrenchSlot, x: 720 }],
            [screwdriver, { icon: screwdriverSlot, x: 755 }]
        ]);

        /* rocket at the end of the level - level 1 is shorter than the others */
        this.rocket = this.physics.add.sprite(
            this.levelNumber === 1 ? 2246 : 4646,
            69,
            `rocket${this.activeAstronaut}`,
            0
        );
        this.rocket.setOrigin(0, 0);
        const rocketBody = this.rocket.body as Phaser.Physics.Arcade.Body;
        rocketBody.updateFromGameObject();
        rocketBody.allowGravity = false;
        rocketBody.immovable = true;

        /* astronaut */
        const charKey = `char${this.activeAstronaut}`;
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
        const alienInfo = aliens[level];
        for (let i = 1; i <= alienInfo.amount; i++) {
            const [x, y, distance] = alienInfo.coordinates[`alien${i}`];
            const alien = new Alien(this, x, y, distance);
            alien.anims.play('alien-walk');
            this.alienGroup.add(alien);
        }

        /* oxygen bottles */
        this.oxygenGroup = this.add.group();
        const oxygenInfo = oxygens[level];
        for (let i = 1; i <= oxygenInfo.amount; i++) {
            const [x, y] = oxygenInfo.coordinates[`oxygen${i}`];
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
        this.physics.add.overlap(this.astronaut, this.toolGroup, (_a, tool) => this.collectTools(tool as Tools));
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

    addHudImage(x: number, y: number, key: string, frame?: number): Phaser.GameObjects.Image {
        return this.add.image(x, y, key, frame).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_HUD);
    }

    /* reload the scene, either with the next level or to retry the current one */
    loadLevel(mode: 'next' | 'restart') {
        this.scene.restart({
            playerConfig: this.playerConfig,
            media: this.media,
            activeAstronaut: this.activeAstronaut,
            levelNumber: this.levelNumber,
            lifeCounter: this.lifeCounter,
            score: mode === 'restart' ? this.oldScore : this.score
        } satisfies PlayData);
    }

    playSound(sound: Phaser.Sound.BaseSound, config?: Phaser.Types.Sound.SoundConfig) {
        if (this.playerConfig.sound.soundOn) {
            sound.play(config);
        }
    }

    /* full tank, counting down again */
    refillOxygen() {
        this.timer?.remove(false);
        this.oxygenTank.anims.stop();
        this.oxygenCounter = 9;
        this.oxygenTank.setFrame(this.oxygenCounter);
        this.oxygenCounter -= 1;
        this.timer = this.time.addEvent({
            delay: this.levelNumber === 1 ? 5000 : 3000,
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
            this.playSound(this.media.loseLifeSound);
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
        this.playSound(this.media.gameOverSound);
        this.scene.start('gameOver', { playerConfig: this.playerConfig, media: this.media });
        return true;
    }

    collectElement(tile: Phaser.Tilemaps.Tile) {
        this.layer.removeTileAt(tile.x, tile.y);
        this.playSound(this.media.collectElementSound);
        this.score += 5;
        this.scoreText.setText(String(this.score));
        /* if all elements of a level are collected, the astronaut may get a bonus life */
        this.astronaut.collected++;
    }

    collectOxygen(oxygenBottle: Oxygen) {
        oxygenBottle.disableBody(true, true);
        this.playSound(this.media.collectOxygenSound);
        this.refillOxygen();
    }

    collectTools(tool: Tools) {
        const slot = this.toolSlots.get(tool);
        if (!slot) return;
        tool.disableBody(true, true);
        this.playSound(this.media.collectToolSound);
        slot.icon.destroy();
        this.addHudImage(slot.x, 10, 'tools', Number(tool.frame.name));
        this.toolsCollected += 1;
    }

    collideWithAlien() {
        if (this.time.now > this.lifeTimer) {
            this.lifeCounter -= 1;
            this.playSound(this.media.collideWithAlienSound);
            this.showLife(this.lifeCounter);
            this.lifeTimer = this.time.now + 1000;
            this.checkLifeCounter();
        }
    }

    /* astronaut touches the rocket - level is finished if all tools have been collected */
    hitFinish() {
        if (this.toolsCollected !== 3 || this.rocketLaunched) {
            return;
        }
        this.rocketLaunched = true;
        this.astronaut.disableBody(true, true);
        this.timer?.remove(false);
        this.playSound(this.media.completeLevelSound);

        const rocketBody = this.rocket.body as Phaser.Physics.Arcade.Body;
        rocketBody.immovable = false;
        rocketBody.velocity.y = -150;
        this.rocket.setFrame(1);

        this.score += 25;
        this.scoreText.setText(String(this.score));

        if (this.astronaut.collected === amountElements[`level${this.levelNumber}`] && this.lifeCounter < 3) {
            this.lifeCounter += 1;
            this.showLife(this.lifeCounter);
        }

        this.timer2 = this.time.delayedCall(3500, this.playVideo, [], this);
    }

    /* play the cutscene between levels, or go to the bonus level after the last one */
    playVideo() {
        this.media.backgroundMusic.stop();
        this.closePauseMenu();
        this.pauseMenuActive = false;

        if (this.levelNumber < this.finalLevel) {
            this.videoOn = true;
            const key = `${charNames[this.activeAstronaut]}animation${this.levelNumber}`;
            this.cutScene = playCutscene(this, key, !this.playerConfig.sound.soundOn, () => this.endLevel());
        } else {
            /* award points for remaining lives */
            this.score += 50 * this.lifeCounter;
            this.scene.start('bonus', {
                playerConfig: this.playerConfig,
                media: this.media,
                activeAstronaut: this.activeAstronaut,
                score: this.score
            });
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
        this.astronaut.anims.play(`char${this.activeAstronaut}-stop`, true);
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
            this.playerConfig.sound.musicOn ? 1 : 0,
            () => this.changeMusicOnPauseMenu(),
            'controlSound'
        );
        this.soundControl = new Button(
            this,
            -20,
            -70,
            this.playerConfig.sound.soundOn ? 1 : 0,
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
        this.scene.start('intro', { playerConfig: this.playerConfig, media: this.media });
    }

    changeMusicOnPauseMenu() {
        this.playSound(this.media.buttonSound, { volume: 0.2 });
        const music = this.media.backgroundMusic;
        this.playerConfig.sound.musicOn = !this.playerConfig.sound.musicOn;
        if (!this.playerConfig.sound.musicOn) {
            music.pause();
        } else if (music.isPaused) {
            music.resume();
        } else {
            music.play({ loop: true });
        }
        this.musicControl.setCurrentFrame(this.playerConfig.sound.musicOn ? 1 : 0);
    }

    changeSoundOnPauseMenu() {
        this.playerConfig.sound.soundOn = !this.playerConfig.sound.soundOn;
        this.playSound(this.media.buttonSound, { volume: 0.2 });
        this.soundControl.setCurrentFrame(this.playerConfig.sound.soundOn ? 1 : 0);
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
            this.playSound(this.media.loseLifeSound);
            this.showLife(this.lifeCounter);
            if (!this.checkLifeCounter()) {
                this.loadLevel('restart');
            }
        }
    }

    moveAstronaut(step: number) {
        const body = this.astronaut.body as Phaser.Physics.Arcade.Body;
        const charKey = `char${this.activeAstronaut}`;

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
            if (body.x < (this.levelNumber === 1 ? 2200 : 4600)) {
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
