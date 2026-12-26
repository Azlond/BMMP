import * as Phaser from 'phaser';

export default class Intro extends Phaser.Scene {
    constructor() {
        super({ key: 'intro' });
    }

    create() {
        const startBackground = this.add.image(0, 0, 'startBackground').setOrigin(0, 0);
        startBackground.setInteractive({ useHandCursor: true });
        startBackground.once('pointerdown', () => this.scene.start('menu'));
    }
}
