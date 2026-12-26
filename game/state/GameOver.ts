import * as Phaser from 'phaser';

export default class GameOver extends Phaser.Scene {
    playerConfig: PlayerConfig;
    media: Media;

    constructor() {
        super({ key: 'gameOver' });
    }

    init(data: { playerConfig: PlayerConfig; media: Media }) {
        this.playerConfig = data.playerConfig;
        this.media = data.media;
    }

    create() {
        this.add.image(0, 0, 'gameOver').setOrigin(0, 0);

        const restartButton = this.add
            .image(345.5, 500, 'restartButton', 0)
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true });
        restartButton.on('pointerover', () => restartButton.setFrame(1));
        restartButton.on('pointerout', () => restartButton.setFrame(0));
        restartButton.on('pointerdown', () => this.restartGame());
    }

    restartGame() {
        if (this.playerConfig.sound.musicOn) {
            this.media.backgroundMusic.play({ loop: true });
        }
        this.scene.start('menu', { playerConfig: this.playerConfig, media: this.media });
    }
}
