import * as Phaser from 'phaser';
import config from './gameConfig';
import Loading from './scenes/Loading';
import Intro from './scenes/Intro';
import Play from './scenes/Play';
import Menu from './scenes/Menu';
import GameOver from './scenes/GameOver';
import Bonus from './scenes/Bonus';
import Win from './scenes/Win';

const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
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
        game: Phaser.Game;
    }
}
window.game = game;
