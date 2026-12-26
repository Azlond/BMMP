import * as Phaser from 'phaser';

export class Astronaut extends Phaser.Physics.Arcade.Sprite {
    collected: number;

    constructor(scene: Phaser.Scene, x: number, y: number, textureKey: string) {
        super(scene, x, y, textureKey);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setGravityY(1000); // added to world gravity (300), like in the Phaser CE version
        body.maxVelocity.y = 500;

        this.collected = 0;
    }
}
