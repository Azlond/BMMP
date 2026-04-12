export default class Intro extends Phaser.State {
    playerConfig: PlayerConfig;

    media: Media;

    create() {
        const startBackground = this.game.add.sprite(0, 0, 'startBackground');
        startBackground.inputEnabled = true;
        startBackground.input.priorityID = 1;
        startBackground.input.useHandCursor = true;
        startBackground.events.onInputDown.addOnce(() => {
            startBackground.destroy();
            this.startMenu();
        });
    }

    init(playerConfig: PlayerConfig, media: Media) {
        this.playerConfig = playerConfig;
        this.media = media;
    }

    startMenu() {
        this.game.state.start('menu', false, false, this.playerConfig, this.media);
    }
}
