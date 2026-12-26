import * as Phaser from 'phaser';
import { PlayerNames } from './constants';
import { playCutscene } from '../comp/cutscene';

export default class Menu extends Phaser.Scene {
    playerConfig: PlayerConfig;
    media: Media;

    backgroundImage: Phaser.GameObjects.Image;
    playerButtons: Phaser.GameObjects.Image[];
    menuButtons: Phaser.GameObjects.Image[];
    playerNameInputField: Phaser.GameObjects.Text;
    nameCursor: Phaser.GameObjects.Rectangle;
    nameCursorTimer: Phaser.Time.TimerEvent;

    musicControl: Phaser.GameObjects.Image;
    soundControl: Phaser.GameObjects.Image;

    popupImage: Phaser.GameObjects.Image;
    closeButton: Phaser.GameObjects.Image;
    resetButton: Phaser.GameObjects.Image;
    highScoreGroup: Phaser.GameObjects.Group;

    activeAstronaut: number;
    introFinished: boolean;

    missionVideo?: Phaser.GameObjects.Video;
    introVideo?: Phaser.GameObjects.Video;

    private keydownHandler: ((e: KeyboardEvent) => void) | null = null;
    private keyupHandler: (() => void) | null = null;

    constructor() {
        super({ key: 'menu' });
    }

    init(data: { playerConfig: PlayerConfig; media: Media }) {
        this.playerConfig = data.playerConfig;
        this.media = data.media;
    }

    create() {
        /* keep the music running when coming back to the menu */
        if (this.playerConfig.sound.musicOn && !this.media.backgroundMusic.isPlaying) {
            this.media.backgroundMusic.play({ loop: true });
        }

        this.backgroundImage = this.add.image(400, 300, 'optionBackground');

        this.introFinished = false;
        this.keyupHandler = null;

        this.addPlayerButtons();
        this.addMenuButtons();
        /* keep the astronaut selected when coming back from a previous game */
        if (this.activeAstronaut !== undefined) {
            this.playerButtons[this.activeAstronaut].setFrame(1);
        }

        this.playerNameInputField = this.add.text(375, 137, this.playerConfig.name, {
            fontFamily: 'Raleway',
            fontSize: '27px',
            color: '#ffffff'
        });

        /* blinking cursor behind the player name, so it's obvious a name has to be entered */
        this.nameCursor = this.add
            .rectangle(0, this.playerNameInputField.y + 5, 2, this.playerNameInputField.height - 8, 0xffffff)
            .setOrigin(0, 0);
        this.nameCursorTimer = this.time.addEvent({
            delay: 530,
            loop: true,
            callback: () => this.nameCursor.setVisible(!this.nameCursor.visible)
        });
        this.updateNameCursor();

        this.keydownHandler = (event: KeyboardEvent) => {
            const playerName = this.playerNameInputField.text;
            if (event.key === 'Backspace') {
                event.preventDefault();
                this.playerNameInputField.setText(playerName.slice(0, -1));
                this.updateNameCursor();
            } else if (/^[a-z]$/i.test(event.key) && playerName.length < 13) {
                this.playerNameInputField.setText(playerName + event.key.toUpperCase());
                this.updateNameCursor();
            }
        };
        this.input.keyboard!.on('keydown', this.keydownHandler);
    }

    addPlayerButtons() {
        const imageWidth = 153;
        const marginLeft = 93.5 + imageWidth / 2;
        const paddingBetween = 1;
        this.playerButtons = Object.values(PlayerNames).map((name, index) =>
            this.add
                .image(marginLeft + index * imageWidth * paddingBetween, 309, name)
                .setFrame(0)
                .setInteractive({ useHandCursor: true })
                .on('pointerdown', () => this.highlightButton(index))
        );
    }

    addMenuButtons() {
        this.menuButtons = [
            { x: 414, y: 511, name: 'startButton', cb: () => this.startIntro() },
            { x: 701, y: 511, name: 'soundButton', cb: () => this.soundOption() },
            { x: 106, y: 511, name: 'scoreButton', cb: () => this.scoreOption() }
        ].map((loc) =>
            this.add
                .image(loc.x, loc.y, loc.name)
                .setFrame(0)
                .setInteractive({ useHandCursor: true })
                .on('pointerover', function (this: Phaser.GameObjects.Image) {
                    this.setFrame(1);
                })
                .on('pointerout', function (this: Phaser.GameObjects.Image) {
                    this.setFrame(0);
                })
                .on('pointerdown', loc.cb)
        );
    }

    changeMusic() {
        if (this.playerConfig.sound.soundOn) {
            this.media.buttonSound.play({ volume: 0.2 });
        }
        const next = this.musicControl.getData('frame') === 0 ? 1 : 0;
        this.musicControl.setFrame(next).setData('frame', next);
        this.playerConfig.sound.musicOn = !this.playerConfig.sound.musicOn;
        /* the music may be paused (switched off before) or stopped (by a cutscene) - resume() only handles the first */
        const music = this.media.backgroundMusic;
        if (!this.playerConfig.sound.musicOn) {
            music.pause();
        } else if (music.isPaused) {
            music.resume();
        } else {
            music.play({ loop: true });
        }
    }

    changeSound() {
        const next = this.soundControl.getData('frame') === 0 ? 1 : 0;
        this.soundControl.setFrame(next).setData('frame', next);
        this.playerConfig.sound.soundOn = !this.playerConfig.sound.soundOn;
        if (this.playerConfig.sound.soundOn) {
            this.media.buttonSound.play({ volume: 0.2 });
        }
    }

    closeWindow() {
        this.popupImage?.destroy();
        this.musicControl?.destroy();
        this.soundControl?.destroy();
        this.closeButton?.destroy();
        this.resetButton?.destroy();
        if (this.highScoreGroup) {
            this.highScoreGroup.destroy(true);
        }
        this.playerButtons.forEach((b) => b.setVisible(true));
        this.menuButtons.forEach((b) => b.setVisible(true));
    }

    createPopUp(spriteName: string): Phaser.GameObjects.Image {
        this.playerButtons.forEach((b) => b.setVisible(false));
        this.menuButtons.forEach((b) => b.setVisible(false));
        this.popupImage = this.add.image(400, 300, spriteName);
        return this.popupImage;
    }

    handleComplete() {
        if (!this.introFinished) {
            if (this.keydownHandler) {
                this.input.keyboard!.off('keydown', this.keydownHandler);
                this.keydownHandler = null;
            }
            this.removeKeyupHandler();
            this.playerConfig.name = this.playerNameInputField.text;
            this.introFinished = true;
            this.missionVideo?.stop();
            this.scene.start('play', {
                playerConfig: this.playerConfig,
                media: this.media,
                activeAstronaut: this.activeAstronaut
            });
        }
    }

    /* move the cursor behind the last letter and keep it visible while typing */
    updateNameCursor() {
        this.nameCursor.setX(this.playerNameInputField.x + this.playerNameInputField.width + 2);
        this.nameCursor.setVisible(true);
        this.nameCursorTimer.reset({
            delay: 530,
            loop: true,
            callback: () => this.nameCursor.setVisible(!this.nameCursor.visible)
        });
    }

    removeKeyupHandler() {
        if (this.keyupHandler) {
            this.input.keyboard!.off('keyup', this.keyupHandler);
            this.keyupHandler = null;
        }
    }

    highlightButton(player: number) {
        if (this.activeAstronaut !== undefined) {
            this.playerButtons[this.activeAstronaut].setFrame(0);
        }
        this.playerButtons[player].setFrame(1);
        this.activeAstronaut = player;
    }

    readLocal(): Array<[string, number]> | null {
        const scores = localStorage.getItem('highScore');
        return scores ? JSON.parse(scores) : null;
    }

    resetScore() {
        /* not clear() - that would wipe everything else stored for this origin */
        localStorage.removeItem('highScore');
        this.closeWindow();
        this.scoreOption();
    }

    scoreOption() {
        this.createPopUp('scoreBackground');
        this.closeButton = this.add.image(113, 502, 'closeButton').setFrame(0).setInteractive({ useHandCursor: true });
        this.closeButton.on('pointerover', () => this.closeButton.setFrame(1));
        this.closeButton.on('pointerout', () => this.closeButton.setFrame(0));
        this.closeButton.on('pointerdown', () => this.closeWindow());

        this.resetButton = this.add.image(692, 502, 'resetButton').setFrame(0).setInteractive({ useHandCursor: true });
        this.resetButton.on('pointerover', () => this.resetButton.setFrame(1));
        this.resetButton.on('pointerout', () => this.resetButton.setFrame(0));
        this.resetButton.on('pointerdown', () => this.resetScore());

        const rawList = this.readLocal();
        if (rawList !== null) {
            const highScoreList = this.sortHighScore(rawList);
            this.highScoreGroup = this.add.group();
            let firstPlace = 125;
            for (let i = 0; i < highScoreList.length && i < 10; i++) {
                const p = this.add.text(190, firstPlace, `${i + 1}. `, {
                    fontFamily: 'Raleway',
                    fontSize: '30px',
                    color: '#ffffff'
                });
                const n = this.add.text(250, firstPlace, highScoreList[i][0], {
                    fontFamily: 'Raleway',
                    fontSize: '30px',
                    color: '#ffffff'
                });
                const s = this.add.text(550, firstPlace, String(highScoreList[i][1]), {
                    fontFamily: 'Raleway',
                    fontSize: '30px',
                    color: '#ffffff'
                });
                this.highScoreGroup.add(p);
                this.highScoreGroup.add(n);
                this.highScoreGroup.add(s);
                firstPlace += 35;
            }
        }
    }

    sortHighScore(list: Array<[string, number]>): Array<[string, number]> {
        return list.sort(([, a], [, b]) => b - a);
    }

    soundOption() {
        this.createPopUp('soundBackground');

        const musicFrame = this.playerConfig.sound.musicOn ? 1 : 0;
        this.musicControl = this.add
            .image(377, 225, 'controlSound')
            .setFrame(musicFrame)
            .setData('frame', musicFrame)
            .setInteractive({ useHandCursor: true });
        this.musicControl.on('pointerdown', () => this.changeMusic());

        const soundFrame = this.playerConfig.sound.soundOn ? 1 : 0;
        this.soundControl = this.add
            .image(287, 310, 'controlSound')
            .setFrame(soundFrame)
            .setData('frame', soundFrame)
            .setInteractive({ useHandCursor: true });
        this.soundControl.on('pointerdown', () => this.changeSound());

        this.closeButton = this.add.image(390, 500, 'closeButton').setFrame(0).setInteractive({ useHandCursor: true });
        this.closeButton.on('pointerover', () => this.closeButton.setFrame(1));
        this.closeButton.on('pointerout', () => this.closeButton.setFrame(0));
        this.closeButton.on('pointerdown', () => this.closeWindow());
    }

    startGame() {
        /* the intro may end by itself or by a key press - only start the mission video once */
        if (this.missionVideo?.active) return;
        this.removeKeyupHandler();

        this.introVideo?.stop();
        this.introVideo?.destroy();

        /* registered before the video starts - playCutscene completes right away if the video is missing */
        this.introFinished = false;
        this.keyupHandler = () => this.handleComplete();
        this.input.keyboard!.on('keyup', this.keyupHandler);

        this.missionVideo = playCutscene(this, 'mission', !this.playerConfig.sound.soundOn, () =>
            this.handleComplete()
        );
    }

    startIntro() {
        const str = this.playerNameInputField.text;
        if (str.length > 0 && this.activeAstronaut !== undefined) {
            this.backgroundImage.destroy();
            this.playerButtons.forEach((b) => b.destroy());
            this.menuButtons.forEach((b) => b.destroy());
            this.playerNameInputField.destroy();
            this.nameCursorTimer.remove();
            this.nameCursor.destroy();

            if (this.playerConfig.sound.musicOn) {
                this.media.backgroundMusic.stop();
            }

            /* registered before the video starts - playCutscene completes right away if the video is missing */
            this.keyupHandler = () => this.startGame();
            this.input.keyboard!.on('keyup', this.keyupHandler);

            this.introVideo = playCutscene(this, 'intro', !this.playerConfig.sound.soundOn, () => this.startGame());
        }
    }
}
