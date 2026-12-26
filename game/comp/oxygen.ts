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
export const oxygens: Record<
    string,
    {
        amount: number;
        coordinates: Record<string, [number, number]>;
    }
> = {
    level1: {
        amount: 3,
        coordinates: {
            oxygen1: [90, 140],
            oxygen2: [1405, 224],
            oxygen3: [1760, 305]
        }
    },
    level2: {
        amount: 5,
        coordinates: {
            oxygen1: [1008, 256],
            oxygen2: [1749, 416],
            oxygen3: [2096, 32],
            oxygen4: [3330, 416],
            oxygen5: [4269, 416]
        }
    },
    level3: {
        amount: 5,
        coordinates: {
            oxygen1: [1291, 64],
            oxygen2: [3003, 416],
            oxygen3: [1370, 416],
            oxygen4: [3960, 416],
            oxygen5: [2052, 416]
        }
    },
    level4: {
        amount: 3,
        coordinates: {
            oxygen1: [43, 32],
            oxygen2: [2175, 416],
            oxygen3: [3146, 256]
        }
    }
};
