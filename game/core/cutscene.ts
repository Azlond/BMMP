import type * as Phaser from 'phaser';
import config from '../gameConfig';
import { getGameState } from './gameState';

/**
 * Plays a full-screen, camera-fixed cutscene and calls `onComplete` when it ends. Muted if sound is switched off.
 * If the video was not loaded (e.g. there is no mp4 for that astronaut yet), `onComplete` is called right away.
 */
export function playCutscene(
    scene: Phaser.Scene,
    key: string,
    onComplete: () => void
): Phaser.GameObjects.Video | undefined {
    if (!scene.cache.video.exists(key)) {
        console.warn(`Cutscene "${key}" is not loaded, skipping it.`);
        onComplete();
        return undefined;
    }

    const video = scene.add
        .video(config.width / 2, config.height / 2, key)
        .setScrollFactor(0)
        .setDepth(100);

    // The real size is only known once the first frame is decoded. 'textureready' fires before Phaser
    // updates the game object's size, so scale by the dimensions of the underlying <video> element.
    video.once('textureready', () => {
        const element = video.video!;
        video.setScale(config.width / element.videoWidth, config.height / element.videoHeight);
    });
    video.once('complete', onComplete);
    video.setMute(!getGameState(scene).soundOn);
    video.play(false);

    return video;
}
