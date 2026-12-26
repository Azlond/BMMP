import type * as Phaser from 'phaser';

declare global {
    interface PlayerConfig {
        name: string;
        sound: {
            musicOn: boolean;
            soundOn: boolean;
        };
    }

    interface Media {
        backgroundMusic: Phaser.Sound.BaseSound;
        buttonSound: Phaser.Sound.BaseSound;
        collectElementSound: Phaser.Sound.BaseSound;
        collectOxygenSound: Phaser.Sound.BaseSound;
        collectToolSound: Phaser.Sound.BaseSound;
        collideWithAlienSound: Phaser.Sound.BaseSound;
        completeLevelSound: Phaser.Sound.BaseSound;
        gameOverSound: Phaser.Sound.BaseSound;
        loseLifeSound: Phaser.Sound.BaseSound;
    }
}

export {};
