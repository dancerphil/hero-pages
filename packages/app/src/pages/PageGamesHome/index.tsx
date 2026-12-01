import { useState } from 'react';
import { Button, Group, Stack, Text, TextInput, Title } from '@mantine/core';
import { useNavigate } from 'react-router';
import type { GameType, LobbyRoom } from '@hero-pages/games-core';
import { apiPostGameRoom } from '@/api/game';
import { GAMES } from '@/constants/games';
import { useGameSocket } from '@/hooks/useGameSocket';

export function PageGamesHome() {
    const navigate = useNavigate();
    const [roomId, setRoomId] = useState('');
    const { data: rooms } = useGameSocket<LobbyRoom[]>('/api/games/lobby/ws');

    async function createRoom(game: GameType, ai: boolean) {
        const { id } = await apiPostGameRoom({ game, ai });
        navigate(`/games/room/${id}`);
    }

    return (
        <Stack>
            {GAMES.map(({ game, label }) => (
                <Group key={game}>
                    <Title order={4} w={120}>{label}</Title>
                    <Button onClick={() => createRoom(game, true)}>人机对战</Button>
                    <Button variant="light" onClick={() => createRoom(game, false)}>创建房间</Button>
                </Group>
            ))}
            <Group>
                <TextInput placeholder="房间号" value={roomId} onChange={event => setRoomId(event.currentTarget.value)} />
                <Button variant="light" onClick={() => navigate(`/games/room/${roomId.trim().toUpperCase()}`)}>加入</Button>
            </Group>
            <Stack gap="xs">
                <Title order={5}>房间列表</Title>
                {rooms?.length === 0 && <Text c="dimmed" size="sm">暂无房间</Text>}
                {rooms?.map(room => (
                    <Group key={room.id}>
                        <Text w={120}>{GAMES.find(item => item.game === room.game)?.label}</Text>
                        <Text>{room.seats.map(seat => seat ?? '空位').join(' vs ')}</Text>
                        <Text c="dimmed" size="sm">{room.status === 'waiting' ? '等待中' : '对局中'}</Text>
                        <Button size="xs" variant="light" onClick={() => navigate(`/games/room/${room.id}`)}>
                            {room.status === 'waiting' ? '加入' : '观战'}
                        </Button>
                    </Group>
                ))}
            </Stack>
        </Stack>
    );
}
