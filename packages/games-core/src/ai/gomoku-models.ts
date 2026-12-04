import type { GomokuEvaluate } from './gomoku.js';
import { heuristicV3 } from './gomoku-heuristic.js';

type GomokuModelSpec =
    | { kind: 'heuristic'; cPuct: number }
    | { kind: 'nn'; cPuct: number }
    | { kind: 'mix'; policy: string; value: Record<string, number>; cPuct: number };

export const GOMOKU_MODELS = {
    'heuristic-v3': { kind: 'heuristic', cPuct: 1.2 },
    'nn-v5-a1': { kind: 'nn', cPuct: 1.2 },
    'nn-v5-a2': { kind: 'nn', cPuct: 1.2 },
    'nn-v5-a3': { kind: 'nn', cPuct: 1.2 },
    'mix-v5-h3': { kind: 'mix', policy: 'nn-v5-a3', value: { 'nn-v5-a3': 0.5, 'heuristic-v3': 0.5 }, cPuct: 1.2 },
    'nn-v6-base': { kind: 'nn', cPuct: 1.2 },
    'nn-v6-full': { kind: 'nn', cPuct: 1.2 },
    'mix-v6-h3': { kind: 'mix', policy: 'nn-v6-full', value: { 'nn-v6-full': 0.25, 'heuristic-v3': 0.75 }, cPuct: 0.8 },
} satisfies Record<string, GomokuModelSpec>;

export type GomokuModelId = keyof typeof GOMOKU_MODELS;
export const GOMOKU_MODEL_IDS = Object.keys(GOMOKU_MODELS) as GomokuModelId[];
export const DEFAULT_GOMOKU_MODEL: GomokuModelId = 'nn-v6-full';

const specs: Record<string, GomokuModelSpec> = GOMOKU_MODELS;

export const gomokuCPuct = (id: string) => specs[id].cPuct;

export const gomokuEvaluateOf = (id: string, nnEvaluate: (name: string) => GomokuEvaluate): GomokuEvaluate => {
    const spec = specs[id];
    if (spec.kind === 'heuristic') return heuristicV3;
    if (spec.kind === 'nn') return nnEvaluate(id);
    const names = [...new Set([spec.policy, ...Object.keys(spec.value)])];
    const evaluators = Object.fromEntries(names.map(name => [name, gomokuEvaluateOf(name, nnEvaluate)] as const));
    const total = Object.values(spec.value).reduce((sum, weight) => sum + weight, 0);
    return async (board, player) => {
        const results = Object.fromEntries(await Promise.all(names.map(async name => [name, await evaluators[name](board, player)] as const)));
        const value = Object.entries(spec.value).reduce((sum, [name, weight]) => sum + (weight / total) * results[name].value, 0);
        return { value, policy: results[spec.policy].policy };
    };
};
