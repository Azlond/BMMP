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
