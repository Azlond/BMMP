import * as Phaser from 'phaser';

/** A collectible tool lying somewhere in the level. Top-left origin, no gravity. */
export class Tool extends Phaser.Physics.Arcade.Sprite {
    declare body: Phaser.Physics.Arcade.Body;

    constructor(scene: Phaser.Scene, x: number, y: number, frame: number) {
        super(scene, x, y, 'tools', frame);
        this.setOrigin(0, 0);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.allowGravity = false;
    }
}
