import * as Phaser from 'phaser';

/** Oxygen bottle refilling the tank. Top-left origin, no gravity. */
export class Oxygen extends Phaser.Physics.Arcade.Sprite {
    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'oxygen');
        this.setOrigin(0, 0);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        (this.body as Phaser.Physics.Arcade.Body).allowGravity = false;
    }
}
