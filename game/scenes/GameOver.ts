import * as Phaser from 'phaser';
import { addButton } from '../core/ui';
import { SCENES } from './keys';

export default class GameOver extends Phaser.Scene {
    constructor() {
        super({ key: SCENES.gameOver });
    }

    create() {
        this.add.image(0, 0, 'gameOver').setOrigin(0, 0);

        addButton(this, 345.5, 500, 'restartButton', () => this.scene.start(SCENES.menu), { hover: true, origin: 0 });
    }
}
