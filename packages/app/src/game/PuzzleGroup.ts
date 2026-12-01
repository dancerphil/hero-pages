import type { Piece } from './PuzzleTypes';

interface Grid {
    pieces: Piece[];
    cells: Piece[];
    rows: number;
    cols: number;
}

const pieceAt = (input: { grid: Grid; row: number; col: number }): Piece | undefined => {
    const { grid: { cells, rows, cols }, row, col } = input;
    return row >= 0 && row < rows && col >= 0 && col < cols ? cells[row * cols + col] : undefined;
};

const changeGroup = (input: { pieces: Piece[]; fromGroupId: number; toGroupId: number }) => {
    const { pieces, fromGroupId, toGroupId } = input;
    for (const piece of pieces) {
        if (piece.group === fromGroupId) piece.group = toGroupId;
    }
};

const refreshAppearance = (grid: Grid) => {
    const { pieces, cols } = grid;
    for (const piece of pieces) {
        const row = Math.floor(piece.idx / cols);
        const col = piece.idx % cols;
        const same = (r: number, c: number) => pieceAt({ grid, row: r, col: c })?.group === piece.group;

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

export const calcGroup = (grid: Grid): void => {
    const { pieces, cells, rows, cols } = grid;
    let merged = false;
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const piece = cells[row * cols + col];

            const right = pieceAt({ grid, row, col: col + 1 });
            if (right && piece.group !== right.group && piece.row === right.row && piece.col + 1 === right.col) {
                changeGroup({ pieces, fromGroupId: right.group, toGroupId: piece.group });
                merged = true;
            }

            const down = pieceAt({ grid, row: row + 1, col });
            if (down && piece.group !== down.group && piece.col === down.col && piece.row + 1 === down.row) {
                changeGroup({ pieces, fromGroupId: down.group, toGroupId: piece.group });
                merged = true;
            }
        }
    }
    if (merged) calcGroup(grid);
    else refreshAppearance(grid);
};
