import * as Phaser from 'phaser';
import { SCENES } from './keys';

export default class Intro extends Phaser.Scene {
    constructor() {
        super({ key: SCENES.intro });
    }

    create() {
        const startBackground = this.add.image(0, 0, 'startBackground').setOrigin(0, 0);
        startBackground.setInteractive({ useHandCursor: true });
        startBackground.once('pointerdown', () => this.scene.start(SCENES.menu));
    }
}
