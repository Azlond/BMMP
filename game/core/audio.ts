import type * as Phaser from 'phaser';
import { getGameState } from './gameState';

export const MUSIC = 'background_music';

/** sound effect keys, as loaded in the loading scene */
export const SFX = {
    button: 'buttonSound',
    collectElement: 'collectElement',
    collectOxygen: 'collectOxygen',
    collectTool: 'collectTool',
    collideWithAlien: 'collideWithAlien',
    completeLevel: 'completeLevel',
    gameOver: 'gameOver',
    loseLife: 'loseLife'
} as const;
export type SfxKey = (typeof SFX)[keyof typeof SFX];

/** Plays a sound effect if sound is switched on. Each call is its own instance, so effects can overlap. */
export function playSfx(scene: Phaser.Scene, key: SfxKey, config?: Phaser.Types.Sound.SoundConfig): void {
    if (getGameState(scene).soundOn) {
        scene.sound.play(key, config);
    }
}

export function playButtonSound(scene: Phaser.Scene): void {
    playSfx(scene, SFX.button, { volume: 0.2 });
}

/* the sound manager is global, so this is the same instance in every scene */
function music(scene: Phaser.Scene): Phaser.Sound.BaseSound {
    return scene.sound.get(MUSIC) ?? scene.sound.add(MUSIC, { loop: true });
}

/** Starts the background music if it's switched on and not already playing */
export function startMusic(scene: Phaser.Scene): void {
    const m = music(scene);
    if (!getGameState(scene).musicOn || m.isPlaying) return;
    /* paused when it was switched off, stopped after a cutscene */
    if (m.isPaused) {
        m.resume();
    } else {
        m.play();
    }
}

export function stopMusic(scene: Phaser.Scene): void {
    music(scene).stop();
}

/** Switches the music on or off, returns the new setting */
export function toggleMusic(scene: Phaser.Scene): boolean {
    const state = getGameState(scene);
    state.musicOn = !state.musicOn;
    if (state.musicOn) {
        startMusic(scene);
    } else {
        music(scene).pause();
    }
    return state.musicOn;
}

/** Switches the sound effects on or off, returns the new setting */
export function toggleSound(scene: Phaser.Scene): boolean {
    const state = getGameState(scene);
    state.soundOn = !state.soundOn;
    return state.soundOn;
}
