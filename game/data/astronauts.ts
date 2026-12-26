import { FINAL_LEVEL } from './levels';

export interface AstronautConfig {
    name: string;
    /** selection button in the menu */
    menuKey: string;
    menuFile: string;
    /** walking / jumping astronaut */
    spriteKey: string;
    spriteFile: string;
    /** rocket at the end of each level */
    rocketKey: string;
    rocketFile: string;
}

const NAMES = ['jennifer', 'patrick', 'carla', 'hector'] as const;

/** the astronauts to choose from, in the order of the menu */
export const ASTRONAUTS: readonly AstronautConfig[] = NAMES.map((name, i) => ({
    name,
    menuKey: `menu-${name}`,
    menuFile: `menu/startMenu/player${i + 1}Sprite.png`,
    spriteKey: `astronaut-${name}`,
    spriteFile: `astronauts/astronaut_${name}.png`,
    rocketKey: `rocket-${name}`,
    rocketFile: `astronauts/rocket_spritesheet_${name}.png`
}));

export function getAstronaut(index: number): AstronautConfig {
    const astronaut = ASTRONAUTS[index];
    if (!astronaut) {
        throw new Error(`There is no astronaut ${index}`);
    }
    return astronaut;
}

/** cutscenes after each level, the one after the final level is shown on the win screen */
export const CUTSCENE_LEVELS = Array.from({ length: FINAL_LEVEL }, (_, i) => i + 1);

export function cutsceneKey(astronaut: AstronautConfig, levelNumber: number): string {
    return `cutscene-${astronaut.name}-${levelNumber}`;
}

export function cutsceneFile(astronaut: AstronautConfig, levelNumber: number): string {
    return `videos/mp4/${astronaut.name}_animation${levelNumber}.mp4`;
}
