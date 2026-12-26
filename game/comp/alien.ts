import * as Phaser from 'phaser';

export const ALIEN_SPEED = 50;
/** ms an alien needs to notice the astronaut behind it */
export const ALIEN_TURN_DELAY = 100;

/**
 * Patrolling alien. Walks back and forth over `distance` (measured in 60fps frames, as in the original game).
 * Facing is expressed via flipX: Phaser 4 arcade bodies get displaced when a sprite is mirrored with a negative scale.
 */
export class Alien extends Phaser.Physics.Arcade.Sprite {
    declare body: Phaser.Physics.Arcade.Body;

    readonly distance: number;
    pathCounter = 0;
    /** when the alien turns around to the astronaut behind it, while it is behind */
    turnAt: number | undefined;

    constructor(scene: Phaser.Scene, x: number, y: number, distance: number) {
        super(scene, x, y, 'alien');
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.distance = distance;
        this.body.velocity.x = ALIEN_SPEED;
    }

    get facingRight(): boolean {
        return !this.flipX;
    }

    turnAround(): void {
        this.toggleFlipX();
    }
}
