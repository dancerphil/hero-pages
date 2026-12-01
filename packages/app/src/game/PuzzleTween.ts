import type { Piece } from './PuzzleTypes';

const MOVE_MS = 200;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export const stepTween = (piece: Piece, now: number) => {
    const { tween } = piece;
    if (!tween) return;
    const t = Math.min(Math.max((now - tween.start) / MOVE_MS, 0), 1);
    const e = easeInOut(t);
    piece.x = tween.fromX + (tween.toX - tween.fromX) * e;
    piece.y = tween.fromY + (tween.toY - tween.fromY) * e;
    if (t === 1) piece.tween = null;
};
