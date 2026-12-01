import { PUZZLE_FRAGMENT, PUZZLE_VERTEX } from './PuzzleShader';

const TILE_PX = 256;

export interface PuzzlePieceView {
    x: number;
    y: number;
    row: number;
    col: number;
    rightEdge: boolean;
    leftEdge: boolean;
    bottomEdge: boolean;
    topEdge: boolean;
    cornerRight: boolean;
    cornerLeft: boolean;
    cornerBottom: boolean;
    cornerTop: boolean;
}

function context2d(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D 不可用');
    return ctx;
}

function coverSource(input: { image: HTMLImageElement; cols: number; rows: number }) {
    const canvas = document.createElement('canvas');
    canvas.width = input.cols * TILE_PX;
    canvas.height = input.rows * TILE_PX;
    const scale = Math.max(canvas.width / input.image.naturalWidth, canvas.height / input.image.naturalHeight);
    const width = input.image.naturalWidth * scale;
    const height = input.image.naturalHeight * scale;
    context2d(canvas).drawImage(input.image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    return canvas;
}

export function createPuzzleRenderer(input: { canvas: HTMLCanvasElement; image: HTMLImageElement; cols: number; rows: number }) {
    const { canvas, cols, rows } = input;
    const gl = canvas.getContext('webgl2');
    if (!gl) throw new Error('WebGL2 不可用');

    const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error('createShader 失败');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader 编译失败');
        return shader;
    };
    const program = gl.createProgram();
    if (!program) throw new Error('createProgram 失败');
    gl.attachShader(program, compile(gl.VERTEX_SHADER, PUZZLE_VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, PUZZLE_FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, coverSource(input));

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uPos = gl.getUniformLocation(program, 'u_pos');
    const uSize = gl.getUniformLocation(program, 'u_size');
    const uSlice = gl.getUniformLocation(program, 'u_slice');
    const uFlags = gl.getUniformLocation(program, 'u_flags');
    const uCuts = gl.getUniformLocation(program, 'u_cuts');
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const resize = (size: { width: number; height: number; cell: number }) => {
        const ratio = window.devicePixelRatio;
        canvas.width = size.width * ratio;
        canvas.height = size.height * ratio;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uResolution, size.width, size.height);
        gl.uniform2f(uSize, size.cell, size.cell);
    };

    const clear = () => {
        gl.clear(gl.COLOR_BUFFER_BIT);
    };

    const drawPiece = (piece: PuzzlePieceView) => {
        gl.uniform2f(uPos, piece.x, piece.y);
        gl.uniform4f(uSlice, cols, rows, piece.col, piece.row);
        gl.uniform4fv(uFlags, [piece.rightEdge, piece.leftEdge, piece.bottomEdge, piece.topEdge].map(Number));
        gl.uniform4fv(uCuts, [piece.cornerRight, piece.cornerLeft, piece.cornerBottom, piece.cornerTop].map(Number));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    return { resize, clear, drawPiece };
}
