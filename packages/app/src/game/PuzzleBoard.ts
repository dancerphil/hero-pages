import { createPuzzleRenderer } from './PuzzleRenderer';
import { calcGroup } from './PuzzleGroup';
import { stepTween } from './PuzzleTween';
import type { Drag, Piece } from './PuzzleTypes';

export function createPuzzleBoard(input: { canvas: HTMLCanvasElement; image: HTMLImageElement; cols: number; rows: number; onComplete: () => void }) {
    const { canvas, cols, rows, onComplete } = input;
    const renderer = createPuzzleRenderer(input);

    const pieces: Piece[] = [];
    let cells: Piece[] = [];
    let cell = 0;
    let originX = 0;
    let originY = 0;
    let nextGroupId = 1001;
    let drag: Drag | null = null;
    let frameId = 0;

    const cellPos = (idx: number) => ({
        x: originX + (idx % cols) * cell,
        y: originY + Math.floor(idx / cols) * cell,
    });

    const idxAt = (x: number, y: number) => {
        const col = Math.floor((x - originX) / cell);
        const row = Math.floor((y - originY) / cell);
        return row >= 0 && row < rows && col >= 0 && col < cols ? row * cols + col : null;
    };

    const pointer = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const requestFrame = () => {
        if (!frameId) frameId = requestAnimationFrame(frame);
    };

    const moveTo = (piece: Piece, idx: number) => {
        const { x, y } = cellPos(idx);
        piece.tween = { fromX: piece.x, fromY: piece.y, toX: x, toY: y, start: performance.now() };
        requestFrame();
    };

    const setup = () => {
        for (let i = 0; i < cols * rows; i++) {
            pieces.push({
                row: Math.floor(i / cols), col: i % cols, idx: i, group: i, x: 0, y: 0, tween: null,
                rightEdge: false, leftEdge: false, bottomEdge: false, topEdge: false,
                cornerRight: false, cornerLeft: false, cornerBottom: false, cornerTop: false,
            });
        }
        cells = pieces.toSorted(() => Math.random() - 0.5);
        cells.forEach((piece, idx) => {
            piece.idx = idx;
        });
        calcGroup({ pieces, cells, rows, cols });
    };

    const draw = () => {
        renderer.clear();
        for (const piece of pieces) renderer.drawPiece(piece);
    };

    const frame = (now: number) => {
        frameId = 0;
        for (const piece of pieces) stepTween(piece, now);
        draw();
        if (pieces.some(piece => piece.tween)) requestFrame();
    };

    const handleDown = (event: PointerEvent) => {
        const { x, y } = pointer(event);
        const idx = idxAt(x, y);
        if (idx === null) return;
        const dragged = cells[idx];
        const members = pieces.filter(piece => piece.group === dragged.group);
        canvas.setPointerCapture(event.pointerId);
        drag = {
            grabX: x - dragged.x,
            grabY: y - dragged.y,
            members: members.map((piece) => {
                piece.tween = null;
                return { piece, offsetX: piece.x - dragged.x, offsetY: piece.y - dragged.y };
            }),
            empty: new Set(members.map(piece => piece.idx)),
        };
        for (const { piece } of drag.members) {
            pieces.splice(pieces.indexOf(piece), 1);
            pieces.push(piece);
        }
        requestFrame();
    };

    const handleMove = (event: PointerEvent) => {
        if (!drag) return;
        const { x, y } = pointer(event);
        for (const { piece, offsetX, offsetY } of drag.members) {
            piece.x = x - drag.grabX + offsetX;
            piece.y = y - drag.grabY + offsetY;
        }
        requestFrame();
    };

    const handleUp = () => {
        if (!drag) return;
        const { members, empty } = drag;
        drag = null;

        const moves: { piece: Piece; idx: number }[] = [];
        const displaced: Piece[] = [];
        for (const { piece } of members) {
            const idx = idxAt(piece.x + cell / 2, piece.y + cell / 2);
            if (idx === null) {
                for (const member of members) moveTo(member.piece, member.piece.idx);
                return;
            }
            moves.push({ piece, idx });
            if (empty.has(idx)) empty.delete(idx);
            else displaced.push(cells[idx]);
        }

        for (const piece of displaced) {
            piece.group = nextGroupId++;
            const [idx] = empty;
            empty.delete(idx);
            moves.push({ piece, idx });
        }

        for (const { piece, idx } of moves) {
            piece.idx = idx;
            cells[idx] = piece;
            moveTo(piece, idx);
        }

        calcGroup({ pieces, cells, rows, cols });
        if (pieces.every(piece => piece.idx === piece.row * cols + piece.col)) onComplete();
    };

    const resize = (width: number, height: number) => {
        cell = Math.min(width / cols, height / rows);
        originX = (width - cols * cell) / 2;
        originY = (height - rows * cell) / 2;
        renderer.resize({ width, height, cell });
        for (const piece of pieces) {
            piece.tween = null;
            Object.assign(piece, cellPos(piece.idx));
        }
        requestFrame();
    };

    setup();

    canvas.addEventListener('pointerdown', handleDown);
    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerup', handleUp);
    canvas.addEventListener('pointercancel', handleUp);

    return { resize };
}
