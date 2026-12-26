import * as Phaser from 'phaser';

/** Image button with a top-left origin (like Phaser CE buttons). */
export class Button {
    private image: Phaser.GameObjects.Image;

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        frame: number,
        cb: () => void,
        keyName: string
    ) {
        this.image = scene.add.image(x, y, keyName, frame)
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true });
        this.image.on('pointerdown', cb);
    }

    setCurrentFrame(frame: number): this {
        this.image.setFrame(frame);
        return this;
    }

    getButton(): Phaser.GameObjects.Image {
        return this.image;
    }

    destroy(): void {
        this.image.destroy();
    }
}
