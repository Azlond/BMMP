/** [player name, score] */
export type HighScore = readonly [name: string, score: number];

const STORAGE_KEY = 'highScore';

function isHighScore(entry: unknown): entry is HighScore {
    return Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'number';
}

/** all saved scores, best first - empty if there are none or the stored value is broken */
export function readHighScores(): HighScore[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter(isHighScore).toSorted(([, a], [, b]) => b - a) : [];
    } catch {
        return [];
    }
}

/** saves the score, unless the player already has a better one - one entry per name */
export function saveHighScore(name: string, score: number): void {
    const scores = readHighScores();
    const existing = scores.find(([n]) => n === name);
    if (existing && existing[1] >= score) return;
    const updated = [...scores.filter(([n]) => n !== name), [name, score] satisfies HighScore];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function resetHighScores(): void {
    /* not clear() - that would wipe everything else stored for this origin */
    localStorage.removeItem(STORAGE_KEY);
}
