import * as Phaser from 'phaser';
import config from './gameConfig';
import { TEXT_STYLE } from './core/ui';
import Loading from './scenes/Loading';
import Intro from './scenes/Intro';
import Play from './scenes/Play';
import Menu from './scenes/Menu';
import GameOver from './scenes/GameOver';
import Bonus from './scenes/Bonus';
import Win from './scenes/Win';

/*
 * Canvas texts are rendered once, with whatever font is available at that moment - wait for the web font,
 * so the first texts don't fall back to a default font. Without a connection it never arrives, so don't wait forever.
 */
await Promise.race([
    document.fonts.load(`30px ${TEXT_STYLE.fontFamily}`),
    new Promise((resolve) => setTimeout(resolve, 3000))
]);

const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    /* layer for HTML elements on top of the canvas, scaled with it - used for the cutscenes */
    dom: { createContainer: true },
    scale: {
        width: config.width,
        height: config.height,
        /* shrinks to fit small windows, but never grows beyond the size the artwork was made for */
        mode: Phaser.Scale.FIT,
        max: { width: config.width, height: config.height },
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 300 },
            debug: false
        }
    },
    scene: [Loading, Intro, Menu, Play, GameOver, Bonus, Win]
});

declare global {
    interface Window {
        /** only in development, for debugging in the browser console */
        game?: Phaser.Game;
    }
}
if (import.meta.env.DEV) {
    window.game = game;
}
