import { createPuzzleRenderer } from './PuzzleRenderer';

const MOVE_MS = 200;

interface Piece {
    row: number;
    col: number;
    idx: number;
    group: number;
    x: number;
    y: number;
    tween: { fromX: number; fromY: number; toX: number; toY: number; start: number } | null;
    rightEdge: boolean;
    leftEdge: boolean;
    bottomEdge: boolean;
    topEdge: boolean;
    cornerRight: boolean;
    cornerLeft: boolean;
    cornerBottom: boolean;
    cornerTop: boolean;
}

interface Member {
    piece: Piece;
    offsetX: number;
    offsetY: number;
}

interface Drag {
    grabX: number;
    grabY: number;
    members: Member[];
    empty: Set<number>;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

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

    const pieceAt = (row: number, col: number): Piece | undefined => (row >= 0 && row < rows && col >= 0 && col < cols ? cells[row * cols + col] : undefined);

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

    const stepTween = (piece: Piece, now: number) => {
        const { tween } = piece;
        if (!tween) return;
        const t = Math.min(Math.max((now - tween.start) / MOVE_MS, 0), 1);
        const e = easeInOut(t);
        piece.x = tween.fromX + (tween.toX - tween.fromX) * e;
        piece.y = tween.fromY + (tween.toY - tween.fromY) * e;
        if (t === 1) piece.tween = null;
    };

    const changeGroup = (fromGroupId: number, toGroupId: number) => {
        for (const piece of pieces) {
            if (piece.group === fromGroupId) piece.group = toGroupId;
        }
    };

    const calcGroup = (): void => {
        let merged = false;
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const piece = cells[row * cols + col];

                const right = pieceAt(row, col + 1);
                if (right && piece.group !== right.group && piece.row === right.row && piece.col + 1 === right.col) {
                    changeGroup(right.group, piece.group);
                    merged = true;
                }

                const down = pieceAt(row + 1, col);
                if (down && piece.group !== down.group && piece.col === down.col && piece.row + 1 === down.row) {
                    changeGroup(down.group, piece.group);
                    merged = true;
                }
            }
        }
        if (merged) calcGroup();
        else refreshAppearance();
    };

    const refreshAppearance = () => {
        for (const piece of pieces) {
            const row = Math.floor(piece.idx / cols);
            const col = piece.idx % cols;
            const same = (r: number, c: number) => pieceAt(r, c)?.group === piece.group;

            piece.rightEdge = !same(row, col + 1);
            piece.leftEdge = !same(row, col - 1);
            piece.topEdge = !same(row - 1, col);
            piece.bottomEdge = !same(row + 1, col);

            piece.cornerTop = false;
            piece.cornerBottom = false;
            piece.cornerLeft = false;
            piece.cornerRight = false;

            if (!piece.topEdge && !piece.rightEdge && !same(row - 1, col + 1)) {
                piece.cornerTop = true;
                piece.cornerRight = true;
            }
            if (!piece.rightEdge && !piece.bottomEdge && !same(row + 1, col + 1)) {
                piece.cornerRight = true;
                piece.cornerBottom = true;
            }
            if (!piece.bottomEdge && !piece.leftEdge && !same(row + 1, col - 1)) {
                piece.cornerBottom = true;
                piece.cornerLeft = true;
            }
            if (!piece.leftEdge && !piece.topEdge && !same(row - 1, col - 1)) {
                piece.cornerLeft = true;
                piece.cornerTop = true;
            }
        }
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
        calcGroup();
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

        calcGroup();
        if (pieces.every(piece => piece.idx === piece.row * cols + piece.col)) onComplete();
    };

    const resize = (width: number, height: number) => {
        cell = Math.min(width / cols, height / rows);
        originX = (width - cols * cell) / 2;
        originY = (height - rows * cell) / 2;
        renderer.resize({ width, height, cell });
        for (const piece of pieces) {
            piece.tween = null;
            const { x, y } = cellPos(piece.idx);
            piece.x = x;
            piece.y = y;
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
