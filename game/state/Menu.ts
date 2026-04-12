import { PlayerNames } from './constants';

export default class Menu extends Phaser.State {
    playerConfig: PlayerConfig;

    media: Media;

    /**
     * @description Background of the menu screen
     */
    background: Phaser.Sprite;

    /**
     * @description Array containing the player selection buttons
     */
    playerButtons: Phaser.Button[];

    /**
     * @description Array containing menu buttons
     */
    menuButtons: Phaser.Button[];

    /**
     * @description Input field for the player name
     */
    playerNameInputField: Phaser.Text;

    mControlX: number;

    mControlY: number;

    sControlX: number;

    sControlY: number;

    musicControl: Phaser.Button;

    soundControl: Phaser.Button;

    popup: Phaser.Sprite;

    activeAstronaut: number;

    highScoreGroup: Phaser.Group;

    introFinished: boolean;

    missionVideo: Phaser.Video;

    playerButtonsSetup: { x: number; y: number; name: string }[];

    closeButton: Phaser.Button;

    resetButton: Phaser.Button;

    introVideo: Phaser.Video;

    constructor() {
        super();
        this.mControlX = -66;
        this.mControlY = -130;
        this.sControlX = -156;
        this.sControlY = -45;

        this.playerButtonsSetup = [
            { x: -306, y: -130, name: PlayerNames.JENNIFER },
            { x: -153, y: -130, name: PlayerNames.PATRICK },
            { x: 0, y: -130, name: PlayerNames.CARLA },
            { x: 153, y: -130, name: PlayerNames.HECTOR }
        ];
    }

    addPlayerButtons() {
        this.playerButtons = this.playerButtonsSetup.map(
            (loc, i) => this.game.add.button(
                loc.x,
                loc.y,
                loc.name,
                () => this.highlightButton(i),
                this,
                1,
                0
            )
        );
        this.playerButtons.forEach((pb) => {
            this.background.addChild(pb);
        });
    }

    addMenuButtons() {
        const menuButtonsSetup = [
            {
                x: -36,
                y: 193,
                name: 'startButton',
                callback: () => this.startIntro()
            },
            {
                x: 280,
                y: 188,
                name: 'soundButton',
                callback: () => this.soundOption()
            },
            {
                x: -316,
                y: 188,
                name: 'scoreButton',
                callback: () => this.scoreOption()
            }
        ];

        this.menuButtons = menuButtonsSetup.map((loc) => this.game.add.button(
            loc.x,
            loc.y,
            loc.name,
            loc.callback,
            this,
            1,
            0
        ));
        this.menuButtons.forEach((mb) => {
            this.background.addChild(mb);
        });
    }

    changeMusic() {
        if (this.playerConfig.sound.soundOn) {
            this.media.buttonSound.play('', 0, 0.2);
        }
        this.musicControl.setFrames(+(!this.musicControl.frame), +(!this.musicControl.frame));
        if (this.playerConfig.sound.musicOn) {
            this.media.backgroundMusic.pause();
        } else {
            this.media.backgroundMusic.resume();
        }
        this.playerConfig.sound.musicOn = !this.playerConfig.sound.musicOn;
    }

    changeSound() {
        this.soundControl.setFrames(+(!this.soundControl.frame), +(!this.soundControl.frame));
        this.playerConfig.sound.soundOn = !this.playerConfig.sound.soundOn;
        if (this.playerConfig.sound.soundOn) {
            this.media.buttonSound.play('', 0, 0.2);
        }
    }

    closeWindow() {
        this.popup.destroy();

        this.menuButtons.forEach((b) => {
            this.background.addChild(b);
        });

        this.playerButtons.forEach((b) => {
            this.background.addChild(b);
        });

        if (this.highScoreGroup) {
            this.highScoreGroup.destroy();
        }
    }

    create() {
        if (this.playerConfig.sound.musicOn) {
            this.media.backgroundMusic.loopFull();
        }

        this.background = this.game.add.sprite(400, 300, 'optionBackground');
        this.background.alpha = 1.0;
        this.background.anchor.set(0.5);

        this.addPlayerButtons();
        this.addMenuButtons();

        this.playerNameInputField = this.game.add.text(
            375,
            137,
            this.playerConfig.name,
            {
                font: '27px Raleway',
                fill: '#ffffff'
            }
        );

        /* only allow letters (up to 13 chars) and backspace */
        this.game.input.keyboard.onDownCallback = (event: KeyboardEvent) => {
            const playerName = this.playerNameInputField.text;
            if (event.key === 'Backspace') {
                event.preventDefault();
                this.playerNameInputField.text = playerName.slice(0, -1);
            } else if (/^[a-z]$/i.test(event.key) && playerName.length < 13) {
                this.playerNameInputField.text += event.key.toUpperCase();
            }
        };
    }

    createPopUp(spriteName: string): Phaser.Sprite {
        const popup = this.game.add.sprite(400, 300, spriteName);
        popup.alpha = 1.0;
        popup.anchor.set(0.5);
        this.playerButtons.forEach((b) => {
            this.background.removeChild(b);
        });
        this.menuButtons.forEach((b) => {
            this.background.removeChild(b);
        });
        return popup;
    }

    handleComplete() {
        if (!this.introFinished) {
            this.game.input.keyboard.removeCallbacks();
            this.playerConfig.name = this.playerNameInputField.text;
            this.game.state.start(
                'play',
                true,
                false,
                this.playerConfig,
                this.media,
                this.activeAstronaut
            );
            this.introFinished = true;
            this.missionVideo.stop();
        }
    }

    highlightButton(player: number) {
        if (this.activeAstronaut !== undefined) {
            this.playerButtons[this.activeAstronaut].setFrames(1, 0);
        }
        this.playerButtons[player].setFrames(1, 1);
        this.activeAstronaut = player;
    }

    init(playerConfig: PlayerConfig, media: Media) {
        this.playerConfig = playerConfig;
        this.media = media;
    }

    readLocal(): Array<[string, number]> | null {
        const scores = localStorage.getItem('highScore');
        return scores ? JSON.parse(scores) : null;
    }

    resetScore() {
        localStorage.clear();
        this.closeWindow();
        this.scoreOption();
    }

    scoreOption() {
        this.popup = this.createPopUp('scoreBackground');

        this.closeButton = this.game.add.button(
            -316,
            188,
            'closeButton',
            this.closeWindow,
            this,
            1,
            0
        );
        this.popup.addChild(this.closeButton);

        this.resetButton = this.game.add.button(
            260,
            188,
            'resetButton',
            this.resetScore,
            this,
            1,
            0
        );
        this.popup.addChild(this.resetButton);

        const rawList = this.readLocal();

        if (rawList !== null) {
            const highScoreList = this.sortHighScore(rawList);

            let firstPlace = 125;

            this.highScoreGroup = this.game.add.group();

            for (let i = 0; i < highScoreList.length && i < 10; i++) {
                const p = this.game.add.text(190, firstPlace, `${i + 1}. `, {
                    font: '30px Raleway',
                    fill: '#ffffff'
                });

                const n = this.game.add.text(250, firstPlace, highScoreList[i][0], {
                    font: '30px Raleway',
                    fill: '#ffffff'
                });

                const s = this.game.add.text(550, firstPlace, String(highScoreList[i][1]), {
                    font: '30px Raleway',
                    fill: '#ffffff'
                });

                this.highScoreGroup.add(n);
                this.highScoreGroup.add(s);
                this.highScoreGroup.add(p);
                firstPlace += 35;
            }
        }
    }

    sortHighScore(highScoreList: Array<[string, number]>): Array<[string, number]> {
        return highScoreList.sort(([, a], [, b]) => b - a);
    }

    soundOption() {
        this.popup = this.createPopUp('soundBackground');

        this.musicControl = this.game.add.button(
            this.mControlX,
            this.mControlY,
            'controlSound',
            this.changeMusic,
            this,
            this.playerConfig.sound.musicOn ? 1 : 0,
            this.playerConfig.sound.musicOn ? 1 : 0
        );
        this.popup.addChild(this.musicControl);

        this.soundControl = this.game.add.button(
            this.sControlX,
            this.sControlY,
            'controlSound',
            this.changeSound,
            this,
            this.playerConfig.sound.soundOn ? 1 : 0,
            this.playerConfig.sound.soundOn ? 1 : 0
        );
        this.popup.addChild(this.soundControl);

        this.closeButton = this.game.add.button(
            -36,
            188,
            'closeButton',
            this.closeWindow,
            this,
            1,
            0
        );
        this.popup.addChild(this.closeButton);
    }

    startGame() {
        this.introVideo.stop();
        this.missionVideo = this.game.add.video('mission', './assets/videos/Mission.mkv');
        if (!this.playerConfig.sound.soundOn) {
            this.missionVideo.mute = true;
        }
        this.missionVideo.play(true);
        this.introFinished = false;
        this.missionVideo.loop = false;
        this.missionVideo.onComplete.add(() => this.handleComplete());
        this.missionVideo.addToWorld(400, 300, 0.5, 0.5);
        this.game.input.keyboard.onUpCallback = () => {
            this.handleComplete();
        };
    }

    startIntro() {
        const str = this.playerNameInputField.text;

        if (str.length > 0 && this.activeAstronaut !== undefined) {
            this.background.destroy();
            this.introVideo = this.game.add.video('intro', './assets/videos/Intro.mkv');
            if (!this.playerConfig.sound.soundOn) {
                this.introVideo.mute = true;
            }
            this.introVideo.play(true);
            this.introVideo.loop = false;
            this.introVideo.onComplete.add(() => this.startGame());
            this.introVideo.addToWorld(400, 300, 0.5, 0.5);
            this.game.input.keyboard.onUpCallback = () => {
                this.startGame();
            };
            if (this.playerConfig.sound.musicOn) {
                this.media.backgroundMusic.stop();
            }
        }
    }
}
