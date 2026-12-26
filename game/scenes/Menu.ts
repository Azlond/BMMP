import * as Phaser from 'phaser';
import { startMusic, stopMusic } from '../core/audio';
import { type Cutscene, playCutscene } from '../core/cutscene';
import { type TextureKey, VIDEOS } from '../core/assets';
import { type GameState, getGameState } from '../core/gameState';
import { readHighScores, resetHighScores } from '../core/highScores';
import { ASTRONAUTS } from '../data/astronauts';
import { addButton, addMusicLever, addSoundLever, TEXT_STYLE } from '../core/ui';
import { SCENES } from './keys';

export default class Menu extends Phaser.Scene {
    state!: GameState;

    backgroundImage!: Phaser.GameObjects.Image;
    playerButtons!: Phaser.GameObjects.Image[];
    menuButtons!: Phaser.GameObjects.Image[];
    playerNameInputField!: Phaser.GameObjects.Text;
    nameCursor!: Phaser.GameObjects.Rectangle;
    nameCursorTimer!: Phaser.Time.TimerEvent;

    /** everything shown in the open high score or sound popup */
    popup: Phaser.GameObjects.GameObject[] = [];

    introFinished!: boolean;

    missionVideo: Cutscene | undefined;
    introVideo: Cutscene | undefined;

    private keydownHandler: ((e: KeyboardEvent) => void) | null = null;
    private keyupHandler: (() => void) | null = null;

    constructor() {
        super({ key: SCENES.menu });
    }

    create() {
        this.state = getGameState(this);
        startMusic(this);

        this.backgroundImage = this.add.image(400, 300, 'optionBackground');

        this.introFinished = false;
        this.keyupHandler = null;
        this.popup = [];
        this.introVideo = undefined;
        this.missionVideo = undefined;

        this.addPlayerButtons();
        this.addMenuButtons();
        /* keep the astronaut selected when coming back from a previous game */
        if (this.state.astronaut !== undefined) {
            this.playerButtons[this.state.astronaut]?.setFrame(1);
        }

        this.playerNameInputField = this.add.text(375, 137, this.state.playerName, { ...TEXT_STYLE, fontSize: '27px' });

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
        this.playerButtons = ASTRONAUTS.map(({ menuKey }, index) =>
            this.add
                .image(marginLeft + index * imageWidth * paddingBetween, 309, menuKey)
                .setFrame(0)
                .setInteractive({ useHandCursor: true })
                .on('pointerdown', () => this.highlightButton(index))
        );
    }

    addMenuButtons() {
        this.menuButtons = [
            addButton(this, 414, 511, 'startButton', () => this.startIntro(), { hover: true }),
            addButton(this, 701, 511, 'soundButton', () => this.soundOption(), { hover: true }),
            addButton(this, 106, 511, 'scoreButton', () => this.scoreOption(), { hover: true })
        ];
    }

    closeWindow() {
        for (const object of this.popup) {
            object.destroy();
        }
        this.popup = [];
        this.playerButtons.forEach((b) => b.setVisible(true));
        this.menuButtons.forEach((b) => b.setVisible(true));
    }

    /** `createContent` runs after the background is added, so the content is drawn on top of it */
    openPopup(background: TextureKey, createContent: () => Phaser.GameObjects.GameObject[]) {
        this.playerButtons.forEach((b) => b.setVisible(false));
        this.menuButtons.forEach((b) => b.setVisible(false));
        const image = this.add.image(400, 300, background);
        this.popup = [image, ...createContent()];
    }

    handleComplete() {
        if (!this.introFinished) {
            if (this.keydownHandler) {
                this.input.keyboard!.off('keydown', this.keydownHandler);
                this.keydownHandler = null;
            }
            this.removeKeyupHandler();
            this.state.playerName = this.playerNameInputField.text;
            this.introFinished = true;
            this.missionVideo?.stop();
            this.scene.start(SCENES.play);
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
        if (this.state.astronaut !== undefined) {
            this.playerButtons[this.state.astronaut]?.setFrame(0);
        }
        this.playerButtons[player]?.setFrame(1);
        this.state.astronaut = player;
    }

    resetScore() {
        resetHighScores();
        this.closeWindow();
        this.scoreOption();
    }

    scoreOption() {
        this.openPopup('scoreBackground', () => [
            addButton(this, 113, 502, 'closeButton', () => this.closeWindow(), { hover: true }),
            addButton(this, 692, 502, 'resetButton', () => this.resetScore(), { hover: true }),
            ...readHighScores()
                .slice(0, 10)
                .flatMap(([name, score], i) => {
                    const y = 125 + i * 35;
                    return [
                        this.add.text(190, y, `${i + 1}. `, TEXT_STYLE),
                        this.add.text(250, y, name, TEXT_STYLE),
                        this.add.text(550, y, String(score), TEXT_STYLE)
                    ];
                })
        ]);
    }

    soundOption() {
        this.openPopup('soundBackground', () => [
            addMusicLever(this, 377, 225),
            addSoundLever(this, 287, 310),
            addButton(this, 390, 500, 'closeButton', () => this.closeWindow(), { hover: true })
        ]);
    }

    startGame() {
        /* the intro may end by itself or by a key press - only start the mission video once */
        if (this.missionVideo) return;
        this.removeKeyupHandler();

        this.introVideo?.stop();

        /* registered before the video starts - playCutscene completes right away if the video is missing */
        this.introFinished = false;
        this.keyupHandler = () => this.handleComplete();
        this.input.keyboard!.on('keyup', this.keyupHandler);

        this.missionVideo = playCutscene(this, VIDEOS.mission, () => this.handleComplete());
    }

    startIntro() {
        const str = this.playerNameInputField.text;
        if (str.length > 0 && this.state.astronaut !== undefined) {
            this.backgroundImage.destroy();
            this.playerButtons.forEach((b) => b.destroy());
            this.menuButtons.forEach((b) => b.destroy());
            this.playerNameInputField.destroy();
            this.nameCursorTimer.remove();
            this.nameCursor.destroy();

            stopMusic(this);

            /* registered before the video starts - playCutscene completes right away if the video is missing */
            this.keyupHandler = () => this.startGame();
            this.input.keyboard!.on('keyup', this.keyupHandler);

            this.introVideo = playCutscene(this, VIDEOS.intro, () => this.startGame());
        }
    }
}
