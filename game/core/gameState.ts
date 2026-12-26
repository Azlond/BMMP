import type * as Phaser from 'phaser';

/** Settings and choices that last for the whole session, shared by all scenes through the registry */
export interface GameState {
    playerName: string;
    /** index into ASTRONAUTS, undefined until one is picked in the menu */
    astronaut: number | undefined;
    musicOn: boolean;
    soundOn: boolean;
}

const REGISTRY_KEY = 'gameState';

export function initGameState(scene: Phaser.Scene): void {
    const state: GameState = { playerName: '', astronaut: undefined, musicOn: true, soundOn: true };
    scene.registry.set(REGISTRY_KEY, state);
}

export function getGameState(scene: Phaser.Scene): GameState {
    const state: unknown = scene.registry.get(REGISTRY_KEY);
    if (!state) {
        throw new Error('Game state is not initialised - the game has to start with the loading scene');
    }
    return state as GameState;
}
