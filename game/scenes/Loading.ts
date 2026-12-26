import * as Phaser from 'phaser';
import { loadAssets } from '../core/assets';
import { MUSIC } from '../core/audio';
import { initGameState } from '../core/gameState';
import { TEXT_STYLE } from '../core/ui';
import { SCENES } from './keys';

export default class Loading extends Phaser.Scene {
    constructor() {
        super({ key: SCENES.loading });
    }

    preload() {
        this.addProgressBar();
        loadAssets(this.load);
    }

    addProgressBar() {
        const { width, height } = this.scale;
        const barWidth = width / 2;
        const x = (width - barWidth) / 2;
        const y = height / 2;

        this.add.text(width / 2, y - 20, 'Loading', TEXT_STYLE).setOrigin(0.5, 1);
        this.add.rectangle(x, y, barWidth, 8, 0xffffff, 0.2).setOrigin(0, 0.5);
        const bar = this.add.rectangle(x, y, 0, 8, 0xffffff).setOrigin(0, 0.5);
        this.load.on(Phaser.Loader.Events.PROGRESS, (progress: number) => {
            bar.width = barWidth * progress;
        });
    }

    create() {
        initGameState(this);
        this.sound.add(MUSIC, { loop: true });
        this.scene.start(SCENES.intro);
    }
}
