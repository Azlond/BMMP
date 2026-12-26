import * as Phaser from 'phaser';
import { playCutscene } from '../core/cutscene';
import { getGameState } from '../core/gameState';
import { cutsceneKey, getAstronaut } from '../data/astronauts';
import { FINAL_LEVEL } from '../data/levels';
import { SCENES } from './keys';

export default class Win extends Phaser.Scene {
    cutScene?: Phaser.GameObjects.Video;
    videoOn: boolean;

    constructor() {
        super({ key: SCENES.win });
    }

    create() {
        this.videoOn = true;
        this.input.keyboard!.addCapture('SPACE');
        this.input.keyboard!.once('keydown-SPACE', () => this.endIntro());

        const key = cutsceneKey(getAstronaut(getGameState(this).astronaut ?? 0), FINAL_LEVEL);
        this.cutScene = playCutscene(this, key, () => this.endIntro());
    }

    endIntro() {
        if (!this.videoOn) return;
        this.videoOn = false;
        this.cutScene?.stop();
        this.cutScene?.destroy();

        this.add.image(0, 0, 'win').setOrigin(0, 0);

        const restartButton = this.add
            .image(345.5, 570, 'restartButton', 0)
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true });
        restartButton.on('pointerover', () => restartButton.setFrame(1));
        restartButton.on('pointerout', () => restartButton.setFrame(0));
        restartButton.on('pointerdown', () => this.scene.start(SCENES.intro));
    }
}
