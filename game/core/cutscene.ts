import type * as Phaser from 'phaser';
import config from '../gameConfig';
import { getGameState } from './gameState';

/**
 * A full-screen video, played as an HTML <video> element in Phaser's DOM layer on top of the canvas.
 * Drawing videos through a WebGL texture made them stutter, the browser plays a DOM video as smoothly as on its own.
 */
export class Cutscene {
    readonly video: HTMLVideoElement;
    private readonly element: Phaser.GameObjects.DOMElement;
    private done = false;

    constructor(scene: Phaser.Scene, url: string, onComplete: () => void) {
        const video = document.createElement('video');
        video.src = url;
        video.playsInline = true;
        video.muted = !getGameState(scene).soundOn;
        /* stretched to the game size, like the WebGL version - the videos are a few pixels smaller than 800x600 */
        Object.assign(video.style, {
            width: `${config.width}px`,
            height: `${config.height}px`,
            objectFit: 'fill',
            background: '#000'
        });
        this.video = video;

        this.element = scene.add.dom(config.width / 2, config.height / 2, video).setScrollFactor(0);
        /* the scene destroys its DOM elements when it shuts down - make sure the video stops with it */
        this.element.once('destroy', () => this.release());

        const finish = () => {
            if (this.done) return;
            this.stop();
            onComplete();
        };
        video.addEventListener('ended', finish);
        video.addEventListener('error', () => {
            console.warn(`Cutscene "${url}" could not be played, skipping it.`);
            finish();
        });
        video.play().catch(() => {
            /* the browser may refuse to play videos with sound before the first click or key press */
            video.muted = true;
            video.play().catch(finish);
        });
    }

    get playing(): boolean {
        return !this.done && !this.video.paused;
    }

    /** stops and removes the video, without calling onComplete */
    stop(): void {
        if (this.done) return;
        this.release();
        this.element.destroy();
    }

    private release(): void {
        if (this.done) return;
        this.done = true;
        this.video.pause();
        /* drop the stream, a paused video would otherwise keep its buffers */
        this.video.removeAttribute('src');
        this.video.load();
    }
}

/**
 * Plays a full-screen cutscene and calls `onComplete` when it ends. Muted if sound is switched off.
 * If the video was not loaded, `onComplete` is called right away.
 */
export function playCutscene(scene: Phaser.Scene, key: string, onComplete: () => void): Cutscene | undefined {
    const entry: unknown = scene.cache.video.get(key);
    if (!entry || typeof entry !== 'object' || !('url' in entry) || typeof entry.url !== 'string') {
        console.warn(`Cutscene "${key}" is not loaded, skipping it.`);
        onComplete();
        return undefined;
    }
    return new Cutscene(scene, entry.url, onComplete);
}
