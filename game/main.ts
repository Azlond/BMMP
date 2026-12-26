import * as Phaser from 'phaser';
import config from './gameConfig';
import Loading from './state/Loading';
import Intro from './state/Intro';
import Play from './state/Play';
import Menu from './state/Menu';
import GameOver from './state/GameOver';
import Bonus from './state/Bonus';
import Win from './state/Win';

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
    scene: [Loading, Intro, Menu, Play, GameOver, Bonus, Win],
});

declare global {
    interface Window {
        game: Phaser.Game;
    }
}
window.game = game;
