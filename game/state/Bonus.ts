import * as Phaser from 'phaser';

/** Tile index of the finish line in the bonus tilemap */
const FINISH_TILE = 41;
const ROCKET_SPEED = 300;

export default class Bonus extends Phaser.Scene {
    rocket: Phaser.Physics.Arcade.Sprite;
    map: Phaser.Tilemaps.Tilemap;
    cursors: Phaser.Types.Input.Keyboard.CursorKeys;
    layer: Phaser.Tilemaps.TilemapLayer;
    scoreText: Phaser.GameObjects.Text;
    collisionTimer: number;
    started: boolean;
    finished: boolean;
    won: boolean;
    infoText: Phaser.GameObjects.Text;
    score: number;
    playerConfig: PlayerConfig;
    media: Media;
    activeAstronaut: number;

    constructor() {
        super({ key: 'bonus' });
    }

    init(data: { playerConfig: PlayerConfig; media: Media; activeAstronaut: number; score: number }) {
        this.playerConfig = data.playerConfig;
        this.media = data.media;
        this.activeAstronaut = data.activeAstronaut;
        this.score = data.score;
    }

    create() {
        this.collisionTimer = 0;
        this.started = false;
        this.finished = false;
        this.won = false;

        this.cursors = this.input.keyboard!.createCursorKeys();
        this.input.keyboard!.once('keydown-ENTER', () => this.start());

        this.add.image(0, 0, 'bonusLevelBackground').setOrigin(0, 0);

        this.map = this.make.tilemap({ key: 'bonusLevel' });
        const tileset = this.map.addTilesetImage('bonusLevel_tilemap', 'bonusLevel_tilemap')!;
        const finishTileset = this.map.addTilesetImage('bonusLevel_tilemap_finish', 'bonusLevel_tilemap_finish')!;
        this.layer = this.map.createLayer(
            'Kachelebene 1',
            [tileset, finishTileset],
            0,
            0
        ) as Phaser.Tilemaps.TilemapLayer;
        this.map.setCollisionBetween(1, 40, true, true, this.layer);

        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        /*
         * The rocket bounces off the left and right edge of the world (the Phaser CE version used invisible walls
         * fixed to the camera - in Phaser 4 those would only move visually, not their bodies).
         * The top stays open, the rocket has to leave the world to win.
         */
        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels, true, true, false, false);

        this.rocket = this.physics.add.sprite(0, 9400, 'bonusRocket').setOrigin(0, 0);
        this.rocket.x = (this.scale.width - this.rocket.width) / 2;
        const rocketBody = this.rocket.body as Phaser.Physics.Arcade.Body;
        rocketBody.updateFromGameObject();
        rocketBody.allowGravity = false;
        rocketBody.setBounce(1, 1);
        rocketBody.setCollideWorldBounds(true);
        this.cameras.main.startFollow(this.rocket);

        this.physics.add.collider(this.rocket, this.layer, () => this.collision());
        this.physics.add.overlap(
            this.rocket,
            this.layer,
            () => this.finish(),
            (_r, tile) => (tile as Phaser.Tilemaps.Tile).index === FINISH_TILE
        );

        this.add.image(9, 10, 'elementScore').setOrigin(0, 0).setScrollFactor(0);
        this.scoreText = this.add
            .text(45, 10, String(this.score), {
                fontFamily: 'Raleway',
                fontSize: '30px',
                color: '#ffffff'
            })
            .setScrollFactor(0);

        this.infoText = this.add
            .text(
                this.scale.width / 3,
                this.scale.height / 10,
                'Travel back to Earth \nAvoid the meteoroids \nPress ENTER to start',
                { fontFamily: 'Raleway', fontSize: '30px', color: '#ffffff' }
            )
            .setScrollFactor(0);
    }

    start() {
        this.infoText.destroy();
        this.started = true;
        (this.rocket.body as Phaser.Physics.Arcade.Body).velocity.y = -ROCKET_SPEED;
    }

    /* hitting a meteoroid costs points - at most every 500ms */
    collision() {
        if (this.time.now > this.collisionTimer) {
            this.score -= 10;
            this.scoreText.setText(String(this.score));
            this.collisionTimer = this.time.now + 500;
        }
    }

    /* crossing the finish line saves the score - the rocket keeps its speed until it leaves the screen */
    finish() {
        if (this.finished) return;
        this.finished = true;
        this.saveLocal();
    }

    parseJson(json: Array<[string, number]>) {
        const pName = this.playerConfig.name;
        const existingIndex = json.findIndex(([name]) => name === pName);
        if (existingIndex !== -1) {
            if (json[existingIndex][1] < this.score) {
                json.splice(existingIndex, 1);
                json.push([pName, this.score]);
                localStorage.setItem('highScore', JSON.stringify(json));
            }
        } else {
            json.push([pName, this.score]);
            localStorage.setItem('highScore', JSON.stringify(json));
        }
    }

    saveLocal() {
        const raw = localStorage.getItem('highScore');
        const scoreArray: Array<[string, number]> = raw ? JSON.parse(raw) : [];
        this.parseJson(scoreArray);
    }

    update() {
        const rocketBody = this.rocket.body as Phaser.Physics.Arcade.Body;

        if (!this.started) {
            return;
        }

        if (this.cursors.left.isDown) {
            rocketBody.velocity.x = -ROCKET_SPEED;
        } else if (this.cursors.right.isDown) {
            rocketBody.velocity.x = ROCKET_SPEED;
        } else if (rocketBody.velocity.x < 50 && rocketBody.velocity.x > -50) {
            rocketBody.velocity.x = 0;
        } else if (rocketBody.velocity.x < 0) {
            rocketBody.velocity.x += 5;
        } else if (rocketBody.velocity.x > 0) {
            rocketBody.velocity.x -= 5;
        }

        /* after bouncing off a meteoroid, fly upwards again */
        if (rocketBody.velocity.y !== -ROCKET_SPEED && this.time.now > this.collisionTimer) {
            rocketBody.velocity.y = -ROCKET_SPEED;
        }

        if (rocketBody.y <= -100 && !this.won) {
            this.won = true;
            this.scene.start('win', {
                playerConfig: this.playerConfig,
                media: this.media,
                activeAstronaut: this.activeAstronaut
            });
        }
    }
}
