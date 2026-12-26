import * as Phaser from 'phaser';

export class Astronaut extends Phaser.Physics.Arcade.Sprite {
    declare body: Phaser.Physics.Arcade.Body;

    /** elements collected in this level */
    collected = 0;

    constructor(scene: Phaser.Scene, x: number, y: number, textureKey: string) {
        super(scene, x, y, textureKey);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.setGravityY(1000); // added to world gravity (300), like in the Phaser CE version
        this.body.maxVelocity.y = 500;
    }
}
