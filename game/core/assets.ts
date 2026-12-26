import type * as Phaser from 'phaser';
import { ASTRONAUTS, CUTSCENE_LEVELS, cutsceneFile, cutsceneKey } from '../data/astronauts';
import { LEVELS, levelKeys } from '../data/levels';
import { MUSIC, SFX } from './audio';

const BASE = './assets/';

/** single images, key → file */
const IMAGES = {
    startBackground: 'menu/startMenu/startBackground.png',
    optionBackground: 'menu/startMenu/optionBackground.png',
    soundBackground: 'menu/soundMenu/soundBackground.png',
    scoreBackground: 'menu/scoreMenu/scoreBackground.png',
    pauseBackground: 'menu/pauseMenu/background.png',
    elementScore: 'elements/gesteinKlein.png',
    bonusLevelBackground: 'darkstars.png',
    bonusRocket: 'bonus_rocket.png',
    toolbar: 'toolbar.png',
    gameOver: 'gameOver.jpg',
    win: 'win.jpg',
    oxygen: 'oxygen.png',
    invisWall: 'invisibleWall.png'
} as const;

/** sprite sheets, key → [file, frame width, frame height] */
const SPRITESHEETS = {
    startButton: ['menu/startMenu/startButtonSprite.png', 100, 35],
    soundButton: ['menu/startMenu/soundButtonSprite.png', 43, 43],
    scoreButton: ['menu/startMenu/highscoreButtonSprite.png', 43, 43],
    closeButton: ['menu/scoreMenu/backButtonSprite.png', 58, 28],
    resetButton: ['menu/scoreMenu/resetButtonSprite.png', 64, 28],
    controlSound: ['menu/soundMenu/soundControlSprite.png', 82, 114],
    restartButton: ['menu/pauseMenu/restartButtonSprite.png', 111, 29],
    continueButton: ['menu/pauseMenu/continueButtonSprite.png', 105, 30],
    quitButton: ['menu/pauseMenu/quitButtonSprite.png', 99, 26],
    lifeCounter: ['Status/livesSprite.png', 55, 40],
    tools: ['Tools/alles.png', 37, 39],
    alien: ['alien.png', 48, 48],
    tank: ['Status/oxygenStatusSprite.png', 43, 82]
} as const satisfies Record<string, readonly [file: string, frameWidth: number, frameHeight: number]>;

/** every sound the game plays needs a file */
const AUDIO = {
    [MUSIC]: 'audio/background_music.ogg',
    [SFX.button]: 'audio/menuSelection.wav',
    [SFX.collectElement]: 'audio/collectElementSound.wav',
    [SFX.collectOxygen]: 'audio/collectOxygenSound.wav',
    [SFX.collectTool]: 'audio/collectToolSound.wav',
    [SFX.collideWithAlien]: 'audio/collideWithAlienSound.wav',
    [SFX.completeLevel]: 'audio/completeLevelSound.wav',
    [SFX.gameOver]: 'audio/gameOverSound.wav',
    [SFX.loseLife]: 'audio/loseLifeSound.wav'
} as const;

/** fixed keys of the textures above; level and astronaut textures come from levelKeys() and ASTRONAUTS */
export type TextureKey = keyof typeof IMAGES | keyof typeof SPRITESHEETS;

/** tilemap and tileset keys of the bonus level - the tileset names have to match the ones in the Tiled JSON */
export const BONUS_LEVEL = {
    tilemap: 'bonusLevel',
    tileset: 'bonusLevel_tilemap',
    finishTileset: 'bonusLevel_tilemap_finish'
} as const;

export const VIDEOS = { intro: 'intro', mission: 'mission' } as const;

export function loadAssets(load: Phaser.Loader.LoaderPlugin): void {
    load.setPath(BASE);

    for (const [key, file] of Object.entries(IMAGES)) {
        load.image(key, file);
    }
    for (const [key, [file, frameWidth, frameHeight]] of Object.entries(SPRITESHEETS)) {
        load.spritesheet(key, file, { frameWidth, frameHeight });
    }
    for (const [key, file] of Object.entries(AUDIO)) {
        load.audio(key, file);
    }

    /* Phaser 4 only stores the URL of a video here, it is streamed when it starts playing */
    load.video(VIDEOS.intro, 'videos/mp4/Intro.mp4');
    load.video(VIDEOS.mission, 'videos/mp4/Mission.mp4');

    LEVELS.forEach((_, i) => {
        const n = i + 1;
        const keys = levelKeys(n);
        keys.backgrounds.forEach((key, layer) => load.image(key, `Level${n}/Level${n}_Ebene${3 - layer}.png`));
        load.tilemapTiledJSON(keys.tilemap, `Tilemap/level${n}_tilemap.json`);
        load.image(keys.tileset, `Tilemap/level${n}_tilemap.png`);
        load.image(keys.groundTileset, `Tilemap/level${n}_tilemap_ground.png`);
    });

    load.tilemapTiledJSON(BONUS_LEVEL.tilemap, 'Tilemap/bonus_level.json');
    load.image(BONUS_LEVEL.tileset, 'Tilemap/level2_tilemap.png');
    load.image(BONUS_LEVEL.finishTileset, 'Tilemap/bonusLevel_tilemap_finish.png');

    for (const astronaut of ASTRONAUTS) {
        load.spritesheet(astronaut.menuKey, astronaut.menuFile, { frameWidth: 153, frameHeight: 278 });
        load.spritesheet(astronaut.spriteKey, astronaut.spriteFile, { frameWidth: 32, frameHeight: 64 });
        load.spritesheet(astronaut.rocketKey, astronaut.rocketFile, { frameWidth: 154, frameHeight: 412 });
        for (const level of CUTSCENE_LEVELS) {
            load.video(cutsceneKey(astronaut, level), cutsceneFile(astronaut, level));
        }
    }
}
