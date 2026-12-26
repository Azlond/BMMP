import * as Phaser from 'phaser';

/** A collectible tool lying somewhere in the level. Top-left origin, no gravity. */
export class Tools extends Phaser.Physics.Arcade.Sprite {
    constructor(scene: Phaser.Scene, x: number, y: number, frame: number) {
        super(scene, x, y, 'tools', frame);
        this.setOrigin(0, 0);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        (this.body as Phaser.Physics.Arcade.Body).allowGravity = false;
    }
}
export const toolLocations: Record<string, number> = {
    level1PliersX: 170,
    level1PliersY: 140,

    level1ScrewX: 1600,
    level1ScrewY: 153,

    level1WrenchX: 1108,
    level1WrenchY: 440,

    level2PliersX: 1400,
    level2PliersY: 120,

    level2ScrewX: 1940,
    level2ScrewY: 120,

    level2WrenchX: 3030,
    level2WrenchY: 120,

    level3PliersX: 1402,
    level3PliersY: 92,

    level3ScrewX: 3825,
    level3ScrewY: 185,

    level3WrenchX: 2850,
    level3WrenchY: 380,

    level4PliersX: 1379,
    level4PliersY: 55,

    level4ScrewX: 4148,
    level4ScrewY: 25,

    level4WrenchX: 3149,
    level4WrenchY: 125
};
