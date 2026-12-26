import * as Phaser from 'phaser';

export default class Intro extends Phaser.Scene {
    playerConfig: PlayerConfig;
    media: Media;

    constructor() {
        super({ key: 'intro' });
    }

    init(data: { playerConfig: PlayerConfig; media: Media }) {
        this.playerConfig = data.playerConfig;
        this.media = data.media;
    }

    create() {
        const startBackground = this.add.image(0, 0, 'startBackground').setOrigin(0, 0.0);
        startBackground.setInteractive({ useHandCursor: true });
        startBackground.once('pointerdown', () => {
            startBackground.destroy();
            this.scene.start('menu', { playerConfig: this.playerConfig, media: this.media });
        });
    }
}
