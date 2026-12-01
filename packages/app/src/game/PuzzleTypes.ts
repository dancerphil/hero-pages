export interface Piece {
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

export interface Member {
    piece: Piece;
    offsetX: number;
    offsetY: number;
}

export interface Drag {
    grabX: number;
    grabY: number;
    members: Member[];
    empty: Set<number>;
}
