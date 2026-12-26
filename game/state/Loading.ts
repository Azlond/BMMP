import * as Phaser from 'phaser';
import { PlayerNames } from './constants';

export default class Loading extends Phaser.Scene {
    constructor() {
        super({ key: 'loading' });
    }

    create() {
        const media: Media = {
            loseLifeSound: this.sound.add('loseLife'),
            collectElementSound: this.sound.add('collectElement'),
            gameOverSound: this.sound.add('gameOver'),
            collectToolSound: this.sound.add('collectTool'),
            collectOxygenSound: this.sound.add('collectOxygen'),
            completeLevelSound: this.sound.add('completeLevel'),
            collideWithAlienSound: this.sound.add('collideWithAlien'),
            backgroundMusic: this.sound.add('background_music'),
            buttonSound: this.sound.add('buttonSound')
        };

        this.scene.start('intro', { playerConfig: {
            name: '',
            sound: { musicOn: true, soundOn: true }
        }, media });
    }

    preload() {
        /* Videos */
        this.load.video('intro', './assets/videos/mp4/Intro.mp4');
        this.load.video('mission', './assets/videos/mp4/Mission.mp4');

        this.load.video('jenniferanimation1', './assets/videos/mp4/jennifer_animation1.mp4');
        this.load.video('jenniferanimation2', './assets/videos/mp4/jennifer_animation2.mp4');
        this.load.video('jenniferanimation3', './assets/videos/mp4/jennifer_animation3.mp4');
        this.load.video('jenniferanimation4', './assets/videos/mp4/jennifer_animation4.mp4');

        // this.load.video('hectoranimation1', './assets/videos/hector_animation1.mkv');
        // this.load.video('hectoranimation2', './assets/videos/hector_animation2.mkv');
        // this.load.video('hectoranimation3', './assets/videos/hector_animation3.mkv');
        // this.load.video('hectoranimation4', './assets/videos/hector_animation4.mkv');

        // this.load.video('carlaanimation1', './assets/videos/carla_animation1.mkv');
        // this.load.video('carlaanimation2', './assets/videos/carla_animation2.mkv');
        // this.load.video('carlaanimation3', './assets/videos/carla_animation3.mkv');
        // this.load.video('carlaanimation4', './assets/videos/carla_animation4.mkv');

        this.load.video('patrickanimation1', './assets/videos/mp4/patrick_animation1.mp4');
        this.load.video('patrickanimation2', './assets/videos/mp4/patrick_animation2.mp4');
        this.load.video('patrickanimation3', './assets/videos/mp4/patrick_animation3.mp4');
        this.load.video('patrickanimation4', './assets/videos/mp4/patrick_animation4.mp4');

        /* Menu images */
        this.load.image('startBackground', './assets/menu/startMenu/startBackground.png');
        this.load.image('optionBackground', './assets/menu/startMenu/optionBackground.png');
        this.load.image('soundBackground', './assets/menu/soundMenu/soundBackground.png');
        this.load.image('scoreBackground', './assets/menu/scoreMenu/scoreBackground.png');
        this.load.image('pauseBackground', './assets/menu/pauseMenu/background.png');
        this.load.image('elementScore', './assets/elements/gesteinKlein.png');

        /* Buttons */
        this.load.spritesheet('startButton', './assets/menu/startMenu/startButtonSprite.png', { frameWidth: 100, frameHeight: 35 });
        this.load.spritesheet('soundButton', './assets/menu/startMenu/soundButtonSprite.png', { frameWidth: 43, frameHeight: 43 });
        this.load.spritesheet('scoreButton', './assets/menu/startMenu/highscoreButtonSprite.png', { frameWidth: 43, frameHeight: 43 });
        this.load.spritesheet('closeButton', './assets/menu/scoreMenu/backButtonSprite.png', { frameWidth: 58, frameHeight: 28 });
        this.load.spritesheet('resetButton', './assets/menu/scoreMenu/resetButtonSprite.png', { frameWidth: 64, frameHeight: 28 });
        this.load.spritesheet('controlSound', './assets/menu/soundMenu/soundControlSprite.png', { frameWidth: 82, frameHeight: 114 });
        this.load.spritesheet('restartButton', './assets/menu/pauseMenu/restartButtonSprite.png', { frameWidth: 111, frameHeight: 29 });
        this.load.spritesheet('continueButton', './assets/menu/pauseMenu/continueButtonSprite.png', { frameWidth: 105, frameHeight: 30 });
        this.load.spritesheet('quitButton', './assets/menu/pauseMenu/quitButtonSprite.png', { frameWidth: 99, frameHeight: 26 });

        /* Characters */
        this.load.spritesheet(PlayerNames.JENNIFER, './assets/menu/startMenu/player1Sprite.png', { frameWidth: 153, frameHeight: 278 });
        this.load.spritesheet(PlayerNames.PATRICK, './assets/menu/startMenu/player2Sprite.png', { frameWidth: 153, frameHeight: 278 });
        this.load.spritesheet(PlayerNames.CARLA, './assets/menu/startMenu/player3Sprite.png', { frameWidth: 153, frameHeight: 278 });
        this.load.spritesheet(PlayerNames.HECTOR, './assets/menu/startMenu/player4Sprite.png', { frameWidth: 153, frameHeight: 278 });

        /* Audio */
        this.load.audio('background_music', './assets/audio/background_music.ogg');
        this.load.audio('loseLife', './assets/audio/loseLifeSound.wav');
        this.load.audio('collectTool', './assets/audio/collectToolSound.wav');
        this.load.audio('collectElement', './assets/audio/collectElementSound.wav');
        this.load.audio('gameOver', './assets/audio/gameOverSound.wav');
        this.load.audio('collectOxygen', './assets/audio/collectOxygenSound.wav');
        this.load.audio('completeLevel', './assets/audio/completeLevelSound.wav');
        this.load.audio('collideWithAlien', './assets/audio/collideWithAlienSound.wav');
        this.load.audio('buttonSound', './assets/audio/menuSelection.wav');

        /* Level backgrounds */
        this.load.image('level1background3', './assets/Level1/Level1_Ebene3.png');
        this.load.image('level1background2', './assets/Level1/Level1_Ebene2.png');
        this.load.image('level1background1', './assets/Level1/Level1_Ebene1.png');
        this.load.image('level2background3', './assets/Level2/Level2_Ebene3.png');
        this.load.image('level2background2', './assets/Level2/Level2_Ebene2.png');
        this.load.image('level2background1', './assets/Level2/Level2_Ebene1.png');
        this.load.image('level3background3', './assets/Level3/Level3_Ebene3.png');
        this.load.image('level3background2', './assets/Level3/Level3_Ebene2.png');
        this.load.image('level3background1', './assets/Level3/Level3_Ebene1.png');
        this.load.image('level4background3', './assets/Level4/Level4_Ebene3.png');
        this.load.image('level4background2', './assets/Level4/Level4_Ebene2.png');
        this.load.image('level4background1', './assets/Level4/Level4_Ebene1.png');
        this.load.image('bonusLevelBackground', './assets/darkstars.png');

        /* Tilemaps */
        this.load.tilemapTiledJSON('level1', './assets/Tilemap/level1_tilemap.json');
        this.load.image('level1_tilemap', './assets/Tilemap/level1_tilemap.png');
        this.load.image('level1_tilemap_ground', './assets/Tilemap/level1_tilemap_ground.png');

        this.load.tilemapTiledJSON('level2', './assets/Tilemap/level2_tilemap.json');
        this.load.image('level2_tilemap', './assets/Tilemap/level2_tilemap.png');
        this.load.image('level2_tilemap_ground', './assets/Tilemap/level2_tilemap_ground.png');

        this.load.tilemapTiledJSON('level3', './assets/Tilemap/level3_tilemap.json');
        this.load.image('level3_tilemap', './assets/Tilemap/level3_tilemap.png');
        this.load.image('level3_tilemap_ground', './assets/Tilemap/level3_tilemap_ground.png');

        this.load.tilemapTiledJSON('level4', './assets/Tilemap/level4_tilemap.json');
        this.load.image('level4_tilemap', './assets/Tilemap/level4_tilemap.png');
        this.load.image('level4_tilemap_ground', './assets/Tilemap/level4_tilemap_ground.png');

        this.load.tilemapTiledJSON('bonusLevel', './assets/Tilemap/bonus_level.json');
        this.load.image('bonusLevel_tilemap', './assets/Tilemap/level2_tilemap.png');
        this.load.image('bonusLevel_tilemap_finish', './assets/Tilemap/bonusLevel_tilemap_finish.png');

        /* Game sprites */
        this.load.spritesheet('char0', './assets/astronauts/astronaut_jennifer.png', { frameWidth: 32, frameHeight: 64 });
        this.load.spritesheet('rocket0', './assets/astronauts/rocket_spritesheet_jennifer.png', { frameWidth: 154, frameHeight: 412 });
        this.load.spritesheet('char1', './assets/astronauts/astronaut_patrick.png', { frameWidth: 32, frameHeight: 64 });
        this.load.spritesheet('rocket1', './assets/astronauts/rocket_spritesheet_patrick.png', { frameWidth: 154, frameHeight: 412 });
        this.load.spritesheet('char2', './assets/astronauts/astronaut_carla.png', { frameWidth: 32, frameHeight: 64 });
        this.load.spritesheet('rocket2', './assets/astronauts/rocket_spritesheet_carla.png', { frameWidth: 154, frameHeight: 412 });
        this.load.spritesheet('char3', './assets/astronauts/astronaut_hector.png', { frameWidth: 32, frameHeight: 64 });
        this.load.spritesheet('rocket3', './assets/astronauts/rocket_spritesheet_hector.png', { frameWidth: 154, frameHeight: 412 });

        this.load.image('bonusRocket', './assets/bonus_rocket.png');
        this.load.image('toolbar', './assets/toolbar.png');
        this.load.spritesheet('lifeCounter', './assets/Status/livesSprite.png', { frameWidth: 55, frameHeight: 40 });
        this.load.spritesheet('tools', './assets/Tools/alles.png', { frameWidth: 37, frameHeight: 39 });
        this.load.image('gameOver', './assets/gameOver.jpg');
        this.load.image('win', './assets/win.jpg');
        this.load.spritesheet('alien', './assets/alien.png', { frameWidth: 48, frameHeight: 48 });
        this.load.spritesheet('tank', './assets/Status/oxygenStatusSprite.png', { frameWidth: 43, frameHeight: 82 });
        this.load.image('oxygen', './assets/oxygen.png');
        this.load.image('invisWall', './assets/invisibleWall.png');
    }
}
