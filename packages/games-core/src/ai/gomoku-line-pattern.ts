import type { Feature } from './gomoku-line.js';

export const popcount = (mask: number) => {
    let n = 0;
    for (let rest = mask; rest; rest &= rest - 1) n++;
    return n;
};

export const bitsOf = (mask: number) => {
    const out: number[] = [];
    for (let rest = mask; rest;) {
        const bit = rest & -rest;
        out.push(bit);
        rest ^= bit;
    }
    return out;
};

const lowIndex = (mask: number) => 31 - Math.clz32(mask & -mask);
export const highIndex = (mask: number) => 31 - Math.clz32(mask);

export const windowsOf = ({ length, blocked }: { length: number; blocked: number }) => {
    const out: number[] = [];
    for (let i = 0; i < length - 4; i++) {
        const window = 31 << i;
        if (!(window & blocked)) out.push(window);
    }
    return out;
};

export const winningMask = ({ stones, windows }: { stones: number; windows: number[] }) => {
    let result = 0;
    for (const window of windows) {
        if (popcount(window & stones) === 4) result |= window & ~stones;
    }
    return result;
};

const isOpen = ({ stones, windows, memo }: { stones: number; windows: number[]; memo: Map<number, boolean> }): boolean => {
    const cached = memo.get(stones);
    if (cached !== undefined) return cached;
    let result: boolean;
    if (popcount(stones) === 4) {
        result = popcount(winningMask({ stones, windows })) >= 2;
    }
    else {
        let extensions = 0;
        for (const window of windows) {
            if ((window & stones) === stones) extensions |= window & ~stones;
        }
        result = bitsOf(extensions).some(bit => isOpen({ stones: stones | bit, windows, memo }));
    }
    memo.set(stones, result);
    return result;
};

export const kindOf = ({ stones, windows, memo }: { stones: number; windows: number[]; memo: Map<number, boolean> }): Feature => {
    const count = popcount(stones);
    const lo = lowIndex(stones);
    const hi = highIndex(stones);
    const contiguous = hi - lo + 1 === count;
    if (count === 4) {
        if (isOpen({ stones, windows, memo })) return 'FOUR_OPEN';
        if (contiguous) return 'FOUR_HALF';
        return stones & (1 << (lo + 2)) ? 'FOUR_GAP31' : 'FOUR_GAP22';
    }
    if (count === 3) {
        if (isOpen({ stones, windows, memo })) return contiguous ? 'THREE_OPEN' : 'THREE_GAP_OPEN';
        if (contiguous) return 'THREE_HALF';
        return hi - lo === 3 ? 'THREE_GAP_HALF' : 'THREE_SPLIT';
    }
    if (count === 2) {
        if (isOpen({ stones, windows, memo })) {
            if (contiguous) return 'TWO_OPEN';
            return hi - lo === 2 ? 'TWO_GAP_OPEN' : 'TWO_WIDE_OPEN';
        }
        return contiguous ? 'TWO_HALF' : 'TWO_GAP_HALF';
    }
    let room = 0;
    for (const window of windows) {
        if (window & stones) room |= window;
    }
    return lo > 0 && room & (1 << (lo - 1)) && room & (1 << (lo + 1)) ? 'ONE_OPEN' : 'ONE_HALF';
};
