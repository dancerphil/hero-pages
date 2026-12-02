import { useState } from 'react';
import { useFieldValue } from '@hero-u/form-core';
import type { SegmentTextareaSegment } from '@hero-u/mantine';
import { Group, Stack } from '@mantine/core';
import { resolveChatAgent } from '@/agents/shared/ChatAgent';
import type { Scene } from '@/agents/shared/ChatScene';
import { AgentBadge } from '@/agents/components/AgentBadge';
import { SceneAgent } from './SceneConfigSceneAgent';
import { useSceneFormContext } from './SceneConfigSceneFormContext';

interface Props {
    tools: [string, string][];
    segments: readonly SegmentTextareaSegment[];
}

export const SceneChatAgent = ({ tools, segments }: Props) => {
    const form = useSceneFormContext();
    const configuration = useFieldValue<Scene['chatAgent']>('chatAgent');
    const agent = resolveChatAgent({ ...form.getValues(), chatAgent: configuration });
    const [selected, setSelected] = useState(false);

    return (
        <Stack gap="xs">
            <Group gap="xs">
                <AgentBadge
                    name={agent.name}
                    color={agent.color ?? 'cyan'}
                    tooltip={agent.prompt || '（空 Prompt）'}
                    selected={selected}
                    onClick={() => setSelected(!selected)}
                />
            </Group>
            {selected && (
                <SceneAgent
                    agent={agent}
                    tools={tools}
                    segments={segments}
                    onChange={patch => form.setFieldValue(
                        'chatAgent',
                        { ...configuration, ...patch },
                    )}
                />
            )}
        </Stack>
    );
};
