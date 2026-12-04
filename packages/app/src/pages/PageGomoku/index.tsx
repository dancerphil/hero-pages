import { useEffect, useState } from 'react';
import { Button, SegmentedControl, Select, Stack, Text } from '@mantine/core';
import { gomokuMove } from '@hero-pages/games-core/ai/gomoku';
import { other, winningLineAt } from '@hero-pages/games-core/ai/gomoku-board';
import { antiGomokuMove, losingLine } from '@hero-pages/games-core/ai/anti-gomoku';
import { DEFAULT_GOMOKU_MODEL, GOMOKU_MODEL_IDS, gomokuCPuct, gomokuEvaluateOf } from '@hero-pages/games-core/ai/gomoku-models';
import type { GomokuBoard, GomokuPlayer } from '@hero-pages/games-core/ai/gomoku';
import { BoardLine } from '@/components/Board/BoardLine';
import { CELLS, nnEvaluate, sessionOf } from './model';

const emptyBoard = (): GomokuBoard => Array.from({ length: CELLS }, (): null => null);
const isFull = (board: GomokuBoard) => board.every(cell => cell !== null);
const nextPaint = () => new Promise<void>((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
});

interface Move {
    board: GomokuBoard;
    pos: number;
    player: GomokuPlayer;
}

interface Verdict {
    winner: GomokuPlayer;
    line: number[];
}

type Mode = 'standard' | 'anti';

const judgeStandard = ({ board, pos, player }: Move): Verdict | null => {
    const line = winningLineAt({ board, pos, player });
    return line && { winner: player, line };
};

const judgeAnti = ({ board, pos, player }: Move): Verdict | null => {
    const line = losingLine({ board, pos, player });
    return line && { winner: other(player), line };
};

const MODES: Record<Mode, {
    judge: (move: Move) => Verdict | null;
    aiMove: (args: { board: GomokuBoard; modelId: string }) => number | Promise<number>;
    result: Record<GomokuPlayer, string>;
    caption: (modelId: string) => string;
}> = {
    standard: {
        judge: judgeStandard,
        aiMove: ({ board, modelId }) => gomokuMove({
            board,
            player: 'white',
            evaluate: gomokuEvaluateOf(modelId, nnEvaluate),
            cPuct: gomokuCPuct(modelId),
        }),
        result: { black: '你赢了', white: 'AI 赢了' },
        caption: modelId => `15×15 交点落子 · 五子连珠 · ${modelId}`,
    },
    anti: {
        judge: judgeAnti,
        aiMove: ({ board }) => antiGomokuMove({ board, player: 'white' }),
        result: { black: '你赢了（AI 连成五子）', white: 'AI 输了（你连成五子）' },
        caption: () => '15×15 交点落子 · 先连五者负',
    },
};

export function PageGomoku() {
    const [mode, setMode] = useState<Mode>('standard');
    const [modelId, setModelId] = useState<string>(DEFAULT_GOMOKU_MODEL);
    const [loaded, setLoaded] = useState(false);
    const [board, setBoard] = useState(emptyBoard);
    const [lastMove, setLastMove] = useState<number | null>(null);
    const [winner, setWinner] = useState<GomokuPlayer | null>(null);
    const [winningLine, setWinningLine] = useState<number[] | null>(null);
    const [thinking, setThinking] = useState(false);

    useEffect(() => {
        (async () => {
            await sessionOf(DEFAULT_GOMOKU_MODEL);
            setLoaded(true);
        })();
    }, []);

    const restart = () => {
        setBoard(emptyBoard());
        setLastMove(null);
        setWinner(null);
        setWinningLine(null);
    };

    const changeMode = (next: Mode) => {
        setMode(next);
        restart();
    };

    const place = async (pos: number) => {
        const { judge, aiMove } = MODES[mode];
        const afterHuman = [...board];
        afterHuman[pos] = 'black';
        setBoard(afterHuman);
        setLastMove(pos);
        const humanVerdict = judge({ board: afterHuman, pos, player: 'black' });
        if (humanVerdict) {
            setWinner(humanVerdict.winner);
            setWinningLine(humanVerdict.line);
            return;
        }
        if (isFull(afterHuman)) return;
        setThinking(true);
        await nextPaint();
        const ai = await aiMove({ board: afterHuman, modelId });
        const afterAi = [...afterHuman];
        afterAi[ai] = 'white';
        setBoard(afterAi);
        setLastMove(ai);
        const aiVerdict = judge({ board: afterAi, pos: ai, player: 'white' });
        if (aiVerdict) {
            setWinner(aiVerdict.winner);
            setWinningLine(aiVerdict.line);
        }
        setThinking(false);
    };

    const draw = winner === null && isFull(board);
    let status: string;
    if (!loaded) status = '加载模型中…';
    else if (winner !== null) status = MODES[mode].result[winner];
    else if (draw) status = '平局';
    else if (thinking) status = 'AI 思考中…';
    else status = '轮到你（黑）';

    return (
        <Stack align="center" gap="md" p="md">
            <Text fw={700}>五子棋</Text>
            <SegmentedControl
                value={mode}
                onChange={v => changeMode(v as Mode)}
                disabled={thinking}
                data={[{ label: '标准', value: 'standard' }, { label: '反向', value: 'anti' }]}
            />
            <Text size="sm" c="dimmed">{status}</Text>
            {mode === 'standard' && (
                <Select data={GOMOKU_MODEL_IDS} value={modelId} onChange={v => v && setModelId(v)} disabled={thinking} w={220} label="模型" />
            )}
            <BoardLine
                board={board}
                lastMove={lastMove}
                winningLine={winningLine}
                disabled={!loaded || thinking || winner !== null || draw}
                onPlace={place}
            />
            <Text size="xs" c="dimmed">{MODES[mode].caption(modelId)}</Text>
            <Button variant="light" onClick={restart}>重新开始</Button>
        </Stack>
    );
}
