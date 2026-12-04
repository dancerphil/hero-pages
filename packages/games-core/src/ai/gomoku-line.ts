import type { GomokuPlayer } from './gomoku.js';
import { bitsOf, highIndex, kindOf, popcount, windowsOf, winningMask } from './gomoku-line-pattern.js';

const SIZE = 15;

export const V3_SCORE = {
    FOUR_OPEN: 1000, FOUR_HALF: 100, FOUR_GAP31: 98, FOUR_GAP22: 96,
    THREE_OPEN: 80, THREE_GAP_OPEN: 78,
    TWO_OPEN: 12, THREE_HALF: 10,
    THREE_GAP_HALF: 8, THREE_SPLIT: 6,
    TWO_GAP_OPEN: 8, TWO_WIDE_OPEN: 6,
    ONE_OPEN: 1, TWO_HALF: 0.8,
    TWO_GAP_HALF: 0.6, ONE_HALF: 0.3,
    SPACE: 0.1, CENTER: 0.02,
};

export type Feature = keyof typeof V3_SCORE;
export const FEATURES = Object.keys(V3_SCORE) as Feature[];
export const REFERENCE = FEATURES.map(name => V3_SCORE[name]);

export interface LineFeatures {
    features: number[];
    wins: number[];
    five: boolean;
    fours: number[];
}

const compareScored = (a: [number, number[]], b: [number, number[]]) => {
    if (a[0] !== b[0]) return a[0] > b[0] ? 1 : -1;
    for (let i = 0; i < a[1].length; i++) {
        if (a[1][i] !== b[1][i]) return a[1][i] > b[1][i] ? 1 : -1;
    }
    return 0;
};

const extract = (text: string): LineFeatures => {
    let stones = 0;
    let blocked = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === 'X') stones |= 1 << i;
        else if (text[i] === 'O') blocked |= 1 << i;
    }
    const windows = windowsOf({ length: text.length, blocked });
    const wins = bitsOf(winningMask({ stones, windows })).map(highIndex);
    let fourMask = 0;
    for (const window of windows) {
        if (popcount(window & stones) === 3) fourMask |= window & ~stones;
    }
    const fours = bitsOf(fourMask).map(highIndex);
    const five = windows.some(window => (stones & window) === window);
    if (five) return { features: FEATURES.map(() => 0), wins, five, fours };

    const memo = new Map<number, boolean>();
    const masks = new Set(windows.map(window => stones & window).filter(Boolean));
    const all = [...masks].map((mask) => {
        const feature = FEATURES.map(() => 0);
        feature[FEATURES.indexOf(kindOf({ stones: mask, windows, memo }))] = 1;
        if (popcount(mask) <= 2) {
            const room = windows.filter(window => (window & mask) === mask).length;
            feature[FEATURES.indexOf('SPACE')] = Math.min(4, room - 1) / 4;
        }
        return { mask, feature };
    });
    const candidates = all.filter(c => !all.some(d => c.mask !== d.mask && (c.mask & d.mask) === c.mask));

    const packed = new Map<number, [number, number[]]>();
    const pack = (remaining: number): [number, number[]] => {
        const cached = packed.get(remaining);
        if (cached) return cached;
        let best: [number, number[]] = [0, FEATURES.map(() => 0)];
        for (const { mask, feature } of candidates) {
            if ((mask & remaining) !== mask) continue;
            const [score, rest] = pack(remaining ^ mask);
            const combined: [number, number[]] = [
                score + feature.reduce((sum, value, i) => sum + value * REFERENCE[i], 0),
                feature.map((value, i) => value + rest[i]),
            ];
            if (compareScored(combined, best) > 0) best = combined;
        }
        packed.set(remaining, best);
        return best;
    };

    return { features: pack(stones)[1], wins, five, fours };
};

const LINE_CACHE_LIMIT = 32768;
const lineCache = new Map<string, LineFeatures>();

export const lineFeatures = (cells: (GomokuPlayer | null)[], player: GomokuPlayer): LineFeatures => {
    const text = cells.map(c => (c === null ? '_' : (c === player ? 'X' : 'O'))).join('');
    const cached = lineCache.get(text);
    if (cached) return cached;
    if (lineCache.size >= LINE_CACHE_LIMIT) lineCache.clear();
    const result = extract(text);
    lineCache.set(text, result);
    return result;
};

const buildLines = () => {
    const lines: number[][] = [];
    const posLines: number[][] = Array.from({ length: SIZE * SIZE }, (): number[] => []);
    const add = (indices: number[]) => {
        const id = lines.length;
        lines.push(indices);
        for (const pos of indices) posLines[pos].push(id);
    };
    const range = (n: number) => Array.from({ length: n }, (_, i) => i);
    for (const row of range(SIZE)) add(range(SIZE).map(col => row * SIZE + col));
    for (const col of range(SIZE)) add(range(SIZE).map(row => row * SIZE + col));
    for (let offset = -(SIZE - 1); offset < SIZE; offset++) {
        const indices = range(SIZE).filter(row => row + offset >= 0 && row + offset < SIZE).map(row => row * SIZE + row + offset);
        if (indices.length >= 5) add(indices);
    }
    for (let offset = 0; offset < SIZE * 2 - 1; offset++) {
        const indices = range(SIZE).filter(row => row <= offset && row > offset - SIZE).map(row => row * SIZE + offset - row);
        if (indices.length >= 5) add(indices);
    }
    return { lines, posLines };
};

const geometry = buildLines();
export const LINES = geometry.lines;
export const POS_LINES = geometry.posLines;
