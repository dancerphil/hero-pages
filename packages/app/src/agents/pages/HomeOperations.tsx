import { Group, Stack, Text } from '@mantine/core';
import { ButtonStart } from '@/agents/components/ButtonStart';
import { FormParams } from '@/agents/components/SelectFormParams';
import { SceneSelect } from '@/agents/components/SelectSceneSelect';
import { useScenes } from '@/agents/regions/scenes';
import { AgentBadge } from '@/agents/components/AgentBadge';
import { useDiscussionDraft } from '@/agents/regions/discussionDraft';
import { OperationsContext } from './HomeOperationsContext';

export const Operations = () => {
    const { sceneUuid } = useDiscussionDraft();
    const scenes = useScenes();

    const scene = scenes.find(item => item.uuid === sceneUuid) ?? scenes[0];

    return (
        <OperationsContext scene={scene}>
            <Stack gap="xs" w="100%">
                {scene ? <FormParams path={['params']} leading={<SceneSelect />} /> : <Text c="dimmed">加载场景中...</Text>}
                {scene && (
                    <Group justify="space-between" gap="md">
                        <Group gap="xs" flex={1}>
                            <Text style={{ whiteSpace: 'nowrap' }} size="sm" c="dimmed">参与智能体：</Text>
                            {scene.agents.map((agent, index) => <AgentBadge key={`${agent.name}-${index}`} name={agent.name} color={agent.color ?? 'gray'} />)}
                        </Group>
                        <Group gap="xs">
                            <ButtonStart />
                        </Group>
                    </Group>
                )}
            </Stack>
        </OperationsContext>
    );
};
