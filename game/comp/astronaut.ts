import * as Phaser from 'phaser';

export class Astronaut extends Phaser.Physics.Arcade.Sprite {
    collected: number;

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        activeAstronaut: string
    ) {
        super(scene, x, y, activeAstronaut);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setGravityY(1000); // added to world gravity (300), like in the Phaser CE version
        body.maxVelocity.y = 500;

        this.collected = 0;
    }
}

export const amountElements: Record<string, number> = {
    level1: 0,
    level2: 32,
    level3: 35,
    level4: 28
};

export const charNames: Record<number, string> = {
    0: 'jennifer',
    1: 'patrick',
    2: 'carla',
    3: 'hector'
};
