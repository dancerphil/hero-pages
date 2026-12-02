import { useState } from 'react';
import { useFieldValue } from '@hero-u/form-core';
import type { SegmentTextareaSegment } from '@hero-u/mantine';
import { ActionIcon, Group, Stack, Text } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import type { AgentConfig } from '@/agents/shared/ChatScene';
import { AgentBadge } from '@/agents/components/AgentBadge';
import { SortableBadgeList, moveIndex } from '@/agents/components/SortableBadgeList';
import { useSceneFormContext, type SceneMode } from './SceneConfigSceneFormContext';
import { SceneAgent } from './SceneConfigSceneAgent';

interface Props {
    tools: [string, string][];
    segments: readonly SegmentTextareaSegment[];
}

export const ListSceneAgent = ({
    tools,
    segments,
}: Props) => {
    const form = useSceneFormContext();
    const mode = useFieldValue<SceneMode>('mode');
    const agents = useFieldValue<AgentConfig[]>('agents');
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const selectedAgent = selectedIndex === null ? undefined : agents[selectedIndex];

    const deleteAgent = (index: number) => {
        form.setFieldValue(
            'agents',
            agents.filter((_, agentIndex) => agentIndex !== index),
        );
        setSelectedIndex(null);
    };

    return (
        <Stack gap="xs">
            <Group gap="xs">
                {agents.length === 0 && (
                    <Text size="sm" c="dimmed">暂无智能体</Text>
                )}
                <SortableBadgeList
                    items={agents}
                    idOf={agent => agent.name}
                    disabled={mode !== 'edit'}
                    onReorder={(next, from, to) => {
                        form.setFieldValue('agents', next);
                        setSelectedIndex(moveIndex({ index: selectedIndex, from, to }));
                    }}
                    renderBadge={(agent, index) => (
                        <AgentBadge
                            name={agent.name}
                            color={agent.color ?? 'blue'}
                            tooltip={agent.prompt || '（空 Prompt）'}
                            selected={selectedIndex === index}
                            onClick={() => setSelectedIndex(
                                selectedIndex === index ? null : index,
                            )}
                        />
                    )}
                />
                {mode === 'edit' && (
                    <ActionIcon
                        variant="default"
                        onClick={() => {
                            form.setFieldValue('agents', [
                                ...agents,
                                {
                                    name: '新智能体',
                                    prompt: '',
                                    color: 'blue',
                                },
                            ]);
                            setSelectedIndex(agents.length);
                        }}
                    >
                        <IconPlus size={16} />
                    </ActionIcon>
                )}
            </Group>
            {selectedAgent && selectedIndex !== null && (
                <SceneAgent
                    agent={selectedAgent}
                    tools={tools}
                    segments={segments}
                    onChange={patch => form.setFieldValue(
                        'agents',
                        agents.map((agent, agentIndex) =>
                            agentIndex === selectedIndex
                                ? { ...agent, ...patch }
                                : agent),
                    )}
                    onDelete={() => deleteAgent(selectedIndex)}
                />
            )}
        </Stack>
    );
};
