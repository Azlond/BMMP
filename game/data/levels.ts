type Point = readonly [x: number, y: number];

export const TOOLS = ['pliers', 'wrench', 'screwdriver'] as const;
export type ToolName = (typeof TOOLS)[number];

export interface LevelConfig {
    /** x of the rocket at the end of the level */
    rocketX: number;
    /** the backgrounds stop scrolling once the astronaut gets this far to the right */
    parallaxLimit: number;
    /** ms between two steps of the oxygen display */
    oxygenInterval: number;
    /** number of element tiles - collecting all of them earns a life back */
    elements: number;
    /** top left corner of each tool */
    tools: Readonly<Record<ToolName, Point>>;
    /** start position and walking distance (in 60fps frames) of each alien */
    aliens: readonly (readonly [x: number, y: number, distance: number])[];
    /** top left corner of each oxygen bottle */
    oxygen: readonly Point[];
}

/** level 1 is shorter, easier and has no aliens; the last level leads to the bonus level */
export const LEVELS = [
    {
        rocketX: 2246,
        parallaxLimit: 2200,
        oxygenInterval: 5000,
        elements: 0,
        tools: { pliers: [170, 140], wrench: [1108, 440], screwdriver: [1600, 153] },
        aliens: [],
        oxygen: [
            [90, 140],
            [1405, 224],
            [1760, 305]
        ]
    },
    {
        rocketX: 4646,
        parallaxLimit: 4600,
        oxygenInterval: 3000,
        elements: 32,
        tools: { pliers: [1400, 120], wrench: [3030, 120], screwdriver: [1940, 120] },
        aliens: [
            [740, 450, 265],
            [1050, 450, 400],
            [1230, 220, 290],
            [2570, 200, 210],
            [3600, 265, 150]
        ],
        oxygen: [
            [1008, 256],
            [1749, 416],
            [2096, 32],
            [3330, 416],
            [4269, 416]
        ]
    },
    {
        rocketX: 4646,
        parallaxLimit: 4600,
        oxygenInterval: 3000,
        elements: 35,
        tools: { pliers: [1402, 92], wrench: [2850, 380], screwdriver: [3825, 185] },
        aliens: [
            [740, 450, 185],
            [1060, 450, 135],
            [1610, 450, 165],
            [2500, 150, 300],
            [3570, 300, 230]
        ],
        oxygen: [
            [1291, 64],
            [3003, 416],
            [1370, 416],
            [3960, 416],
            [2052, 416]
        ]
    },
    {
        rocketX: 4646,
        parallaxLimit: 4600,
        oxygenInterval: 3000,
        elements: 28,
        tools: { pliers: [1379, 55], wrench: [3149, 125], screwdriver: [4148, 25] },
        aliens: [
            [700, 350, 250],
            [2850, 150, 220],
            [3800, 450, 250]
        ],
        oxygen: [
            [43, 32],
            [2175, 416],
            [3146, 256]
        ]
    }
] as const satisfies readonly LevelConfig[];

export const FINAL_LEVEL = LEVELS.length;

/** config of a level, counted from 1 */
export function getLevel(levelNumber: number): LevelConfig {
    const level = LEVELS[levelNumber - 1];
    if (!level) {
        throw new Error(`There is no level ${levelNumber}`);
    }
    return level;
}

/** texture, tilemap and tileset keys of a level - the tileset names have to match the ones in the Tiled JSON */
export function levelKeys(levelNumber: number) {
    const level = `level${levelNumber}`;
    return {
        tilemap: level,
        tileset: `${level}_tilemap`,
        groundTileset: `${level}_tilemap_ground`,
        /** back to front */
        backgrounds: [`${level}background3`, `${level}background2`, `${level}background1`]
    } as const;
}
