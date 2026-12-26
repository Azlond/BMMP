import * as Phaser from 'phaser';
import { loadAssets } from '../core/assets';
import { MUSIC } from '../core/audio';
import { initGameState } from '../core/gameState';
import { SCENES } from './keys';

export default class Loading extends Phaser.Scene {
    constructor() {
        super({ key: SCENES.loading });
    }

    preload() {
        loadAssets(this.load);
    }

    create() {
        initGameState(this);
        this.sound.add(MUSIC, { loop: true });
        this.scene.start(SCENES.intro);
    }
}
