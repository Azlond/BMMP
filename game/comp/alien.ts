import * as Phaser from 'phaser';

export const ALIEN_SPEED = 50;

/**
 * Patrolling alien. Walks back and forth over `distance` (measured in 60fps frames, as in the original game).
 * Facing is expressed via flipX: Phaser 4 arcade bodies get displaced when a sprite is mirrored with a negative scale.
 */
export class Alien extends Phaser.Physics.Arcade.Sprite {
    distance: number;
    turnLTimer: number;
    timerLSet: boolean;
    turnRTimer: number;
    timerRSet: boolean;
    pathCounter: number;

    constructor(scene: Phaser.Scene, x: number, y: number, distance: number) {
        super(scene, x, y, 'alien');
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.distance = distance;
        this.turnLTimer = 0;
        this.timerLSet = false;
        this.turnRTimer = 0;
        this.timerRSet = false;
        this.pathCounter = 0;

        (this.body as Phaser.Physics.Arcade.Body).velocity.x = ALIEN_SPEED;
    }

    get facingRight(): boolean {
        return !this.flipX;
    }

    turnAround(): void {
        this.toggleFlipX();
    }
}

export const aliens: Record<
    string,
    {
        amount: number;
        coordinates: Record<string, [number, number, number]>;
    }
> = {
    level1: {
        amount: 0,
        coordinates: {}
    },
    level2: {
        amount: 5,
        coordinates: {
            alien1: [740, 450, 265],
            alien2: [1050, 450, 400],
            alien3: [1230, 220, 290],
            alien4: [2570, 200, 210],
            alien5: [3600, 265, 150]
        }
    },
    level3: {
        amount: 5,
        coordinates: {
            alien1: [740, 450, 185],
            alien2: [1060, 450, 135],
            alien3: [1610, 450, 165],
            alien4: [2500, 150, 300],
            alien5: [3570, 300, 230]
        }
    },
    level4: {
        amount: 3,
        coordinates: {
            alien1: [700, 350, 250],
            alien2: [2850, 150, 220],
            alien3: [3800, 450, 250]
        }
    }
};
