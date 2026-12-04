import type { GomokuBoard, GomokuEvaluate, GomokuPlayer } from './gomoku.js';
import { getCandidates, other } from './gomoku-board.js';
import { FEATURES, LINES, POS_LINES, REFERENCE, lineFeatures, type LineFeatures } from './gomoku-line.js';

const SIZE = 15;
const CENTER = FEATURES.length - 1;
const VALUE_SCALE = 400;
const POLICY_TEMP = 20;

type LinePair = [LineFeatures, LineFeatures];

interface State {
    player: GomokuPlayer;
    lines: LinePair[];
    features: number[];
}

const scoreOf = (features: number[]) => {
    let score = 0;
    for (let i = 0; i < features.length; i++) score += features[i] * REFERENCE[i];
    return score;
};

const addDelta = ({ features, pair, sign }: { features: number[]; pair: LinePair; sign: 1 | -1 }) => {
    for (let i = 0; i < features.length; i++) {
        features[i] += sign * (pair[0].features[i] - pair[1].features[i]);
    }
};

const centerOf = (pos: number) => {
    const r = Math.floor(pos / SIZE);
    const c = pos % SIZE;
    return Math.max(0, 7 - Math.abs(r - 7) - Math.abs(c - 7));
};

const winningPoints = (state: State, side: number) => {
    const points = new Set<number>();
    state.lines.forEach((pair, i) => {
        const { wins } = pair[side];
        for (const p of wins) points.add(LINES[i][p]);
    });
    return points;
};

const hasFive = (state: State, side: number) => state.lines.some(pair => pair[side].five);

const boardState = (board: GomokuBoard, player: GomokuPlayer): State => {
    const opp = other(player);
    const lines: LinePair[] = [];
    const features = FEATURES.map(() => 0);
    for (const positions of LINES) {
        const cells = positions.map(p => board[p]);
        const pair: LinePair = [lineFeatures(cells, player), lineFeatures(cells, opp)];
        lines.push(pair);
        addDelta({ features, pair, sign: 1 });
    }
    let center = 0;
    board.forEach((cell, p) => {
        if (cell !== null) center += centerOf(p) * (cell === player ? 1 : -1);
    });
    features[CENTER] = center;
    return { player, lines, features };
};

const afterMove = ({ board, state, pos, player }: { board: GomokuBoard; state: State; pos: number; player: GomokuPlayer }): State => {
    const opp = other(state.player);
    const lines = [...state.lines];
    const features = [...state.features];
    const lids = POS_LINES[pos];
    for (const lid of lids) {
        const cells = LINES[lid].map(p => (p === pos ? player : board[p]));
        const pair: LinePair = [lineFeatures(cells, state.player), lineFeatures(cells, opp)];
        addDelta({ features, pair, sign: 1 });
        addDelta({ features, pair: lines[lid], sign: -1 });
        lines[lid] = pair;
    }
    features[CENTER] += centerOf(pos) * (player === state.player ? 1 : -1);
    return { player: state.player, lines, features };
};

const valueOf = ({ board, state, toMove }: { board: GomokuBoard; state: State; toMove: GomokuPlayer }): number => {
    const side = toMove !== state.player ? 1 : 0;
    const sign = side === 0 ? 1 : -1;
    if (hasFive(state, 0)) return 1;
    if (hasFive(state, 1)) return -1;
    if (board.every(cell => cell !== null)) return 0;
    if (winningPoints(state, side).size) return sign * 0.99;
    const threats = winningPoints(state, 1 - side);
    if (threats.size >= 2) return -sign * 0.99;
    if (threats.size) {
        const [pos] = threats;
        const updated = afterMove({ board, state, pos, player: toMove });
        const next = [...board];
        next[pos] = toMove;
        return valueOf({ board: next, state: updated, toMove: other(toMove) });
    }
    return 0.98 * Math.tanh(scoreOf(state.features) / VALUE_SCALE);
};

const forkPoints = ({ board, state, side, candidates }: { board: GomokuBoard; state: State; side: number; candidates?: Set<number> }) => {
    const pool = candidates ?? new Set(state.lines.flatMap((pair, i) => pair[side].fours.map(p => LINES[i][p])));
    const blocks = winningPoints(state, 1 - side);
    if (blocks.size >= 2) return new Set<number>();
    const targets = blocks.size ? new Set([...pool].filter(p => blocks.has(p))) : pool;
    const player = side === 0 ? state.player : other(state.player);
    const forks = new Set<number>();
    for (const pos of targets) {
        if (board[pos] !== null) continue;
        const updated = afterMove({ board, state, pos, player });
        if (winningPoints(updated, side).size >= 2 && winningPoints(updated, 1 - side).size === 0) forks.add(pos);
    }
    return forks;
};

export const heuristicV3: GomokuEvaluate = async (board, player) => {
    const state = boardState(board, player);
    const value = valueOf({ board, state, toMove: player });
    const policy = Array.from({ length: SIZE * SIZE }, (): number => 0);
    if (hasFive(state, 0) || hasFive(state, 1)) return { value, policy };
    const wins = winningPoints(state, 0);
    const blocks = winningPoints(state, 1);
    if (wins.size || blocks.size === 1) {
        const forced = [...(wins.size ? wins : blocks)];
        for (const pos of forced) policy[pos] = 1 / forced.length;
        return { value, policy };
    }
    const cands = getCandidates(board);
    const opponentForks = forkPoints({ board, state, side: 1 });
    const gains: number[] = [];
    const categories: number[] = [];
    for (const pos of cands) {
        const updated = afterMove({ board, state, pos, player });
        gains.push(scoreOf(updated.features.map((v, i) => v - state.features[i])));
        const nextBoard = [...board];
        nextBoard[pos] = player;
        if (winningPoints(updated, 1).size) categories.push(-2);
        else if (winningPoints(updated, 0).size >= 2) categories.push(1);
        else if (forkPoints({ board: nextBoard, state: updated, side: 1, candidates: opponentForks }).size) categories.push(-1);
        else categories.push(0);
    }
    const best = Math.max(...categories);
    const eligible = cands.flatMap((pos, i) => (categories[i] === best ? [{ pos, gain: gains[i] }] : []));
    const peak = Math.max(...eligible.map(e => e.gain));
    const exps = eligible.map(e => Math.exp((e.gain - peak) / POLICY_TEMP));
    let total = 0;
    for (const exp of exps) total += exp;
    eligible.forEach((e, i) => {
        policy[e.pos] = exps[i] / total;
    });
    return { value, policy };
};
