import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { useNavigate, useSearchParams } from 'react-router';
import { BossBlast } from './BossBlast';
import { BossSiege } from './BossSiege';
import { BossSpacetime } from './BossSpacetime';
import { BossThunder } from './BossThunder';
import { BossTidal } from './BossTidal';
import { BossTornado } from './BossTornado';

const BOSSES = [
    { key: 'blast', name: '爆破', Component: BossBlast },
    { key: 'tornado', name: '龙卷', Component: BossTornado },
    { key: 'thunder', name: '雷神', Component: BossThunder },
    { key: 'spacetime', name: '时空', Component: BossSpacetime },
    { key: 'tidal', name: '潮汐', Component: BossTidal },
    { key: 'siege', name: '围攻', Component: BossSiege },
];

export const PageBoss = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const boss = BOSSES.find(item => item.key === searchParams.get('boss'));

    if (boss) {
        return <boss.Component />;
    }

    return (
        <Stack>
            <Title order={4}>Boss</Title>
            {BOSSES.map(({ key, name }) => (
                <Group key={key}>
                    <Text w={120}>{name}</Text>
                    <Button variant="light" onClick={() => navigate(`/boss?boss=${key}`)}>挑战</Button>
                </Group>
            ))}
        </Stack>
    );
};
