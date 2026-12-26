import * as Phaser from 'phaser';
import { SCENES } from './keys';

export default class GameOver extends Phaser.Scene {
    constructor() {
        super({ key: SCENES.gameOver });
    }

    create() {
        this.add.image(0, 0, 'gameOver').setOrigin(0, 0);

        const restartButton = this.add
            .image(345.5, 500, 'restartButton', 0)
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true });
        restartButton.on('pointerover', () => restartButton.setFrame(1));
        restartButton.on('pointerout', () => restartButton.setFrame(0));
        restartButton.on('pointerdown', () => this.scene.start(SCENES.menu));
    }
}
