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
    width: config.width,
    height: config.height,
    type: Phaser.AUTO,
    parent: 'game',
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
