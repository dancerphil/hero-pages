import * as ort from 'onnxruntime-web/wasm';
import type { GomokuEvaluate } from '@hero-pages/games-core/ai/gomoku';

export const CELLS = 15 * 15;

const sessions = new Map<string, Promise<ort.InferenceSession>>();
export const sessionOf = (name: string) => {
    const cached = sessions.get(name);
    if (cached) return cached;
    const created = ort.InferenceSession.create(`/gomoku/${name}.onnx`);
    sessions.set(name, created);
    return created;
};

export const nnEvaluate = (name: string): GomokuEvaluate => async (cells, player) => {
    const session = await sessionOf(name);
    const input = new Float32Array(3 * CELLS);
    cells.forEach((cell, pos) => {
        if (cell === null) input[2 * CELLS + pos] = 1;
        else input[(cell === player ? 0 : 1) * CELLS + pos] = 1;
    });
    const output = await session.run({ board: new ort.Tensor('float32', input, [1, 3, 15, 15]) });
    const logits = output['policy'].data as Float32Array;
    const max = Math.max(...logits);
    const exps = Array.from(logits, l => Math.exp(l - max));
    const sum = exps.reduce((a, b) => a + b, 0);
    return { value: output['value'].data[0] as number, policy: exps.map(e => e / sum) };
};
