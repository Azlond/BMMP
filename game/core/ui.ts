import type * as Phaser from 'phaser';
import type { TextureKey } from './assets';
import { playButtonSound, toggleMusic, toggleSound } from './audio';
import { getGameState } from './gameState';

/** default style of all texts in the game */
export const TEXT_STYLE = {
    fontFamily: 'Raleway',
    fontSize: '30px',
    color: '#ffffff'
} as const satisfies Phaser.Types.GameObjects.Text.TextStyle;

interface ButtonOptions {
    /** frame shown when the button is idle */
    frame?: number;
    /** show frame 1 while the pointer is over the button */
    hover?: boolean;
    /** 0 for the top-left corner (how Phaser CE placed buttons), 0.5 for the center */
    origin?: number;
}

/** A clickable image. Interactive objects only receive input while they are visible and active. */
export function addButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    key: TextureKey,
    onClick: () => void,
    { frame = 0, hover = false, origin = 0.5 }: ButtonOptions = {}
): Phaser.GameObjects.Image {
    const button = scene.add
        .image(x, y, key, frame)
        .setOrigin(origin)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', onClick);
    if (hover) {
        button.on('pointerover', () => button.setFrame(1)).on('pointerout', () => button.setFrame(frame));
    }
    return button;
}

/** lever that switches the background music on (frame 1) or off (frame 0) */
export function addMusicLever(scene: Phaser.Scene, x: number, y: number, origin = 0.5): Phaser.GameObjects.Image {
    const lever: Phaser.GameObjects.Image = addButton(
        scene,
        x,
        y,
        'controlSound',
        () => {
            playButtonSound(scene);
            lever.setFrame(toggleMusic(scene) ? 1 : 0);
        },
        { frame: getGameState(scene).musicOn ? 1 : 0, origin }
    );
    return lever;
}

/** lever that switches the sound effects on (frame 1) or off (frame 0) */
export function addSoundLever(scene: Phaser.Scene, x: number, y: number, origin = 0.5): Phaser.GameObjects.Image {
    const lever: Phaser.GameObjects.Image = addButton(
        scene,
        x,
        y,
        'controlSound',
        () => {
            lever.setFrame(toggleSound(scene) ? 1 : 0);
            /* after toggling - only audible when the sound was just switched on */
            playButtonSound(scene);
        },
        { frame: getGameState(scene).soundOn ? 1 : 0, origin }
    );
    return lever;
}
