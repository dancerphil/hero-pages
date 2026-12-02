import { useState } from 'react';
import { useFieldValue } from '@hero-u/form-core';
import type { SegmentTextareaSegment } from '@hero-u/mantine';
import { ActionIcon, Group, Stack, Text } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import type { MantineColorName } from '@hero-u/mantine';
import type { PromptSegment, Scene } from '@/agents/shared/ChatScene';
import { AgentBadge } from '@/agents/components/AgentBadge';
import { SortableBadgeList, moveIndex } from '@/agents/components/SortableBadgeList';
import {
    renamePromptSegment,
    resolvePromptPlaceholderColor,
} from '@/agents/utils/promptTemplate';
import { ItemPromptSegment } from './SceneConfigItemPromptSegment';
import { useSceneFormContext, type SceneMode } from './SceneConfigSceneFormContext';

interface Props {
    segments: readonly SegmentTextareaSegment[];
    colors: ReadonlyMap<string, MantineColorName>;
}

const nextPromptSegmentName = (promptSegments: PromptSegment[]) => {
    const names = new Set(promptSegments.map(segment => segment.name));
    let index = 1;
    while (names.has(index === 1 ? '新片段' : `新片段 ${index}`)) index += 1;
    return index === 1 ? '新片段' : `新片段 ${index}`;
};

export const ListPromptSegment = ({
    segments,
    colors,
}: Props) => {
    const form = useSceneFormContext();
    const mode = useFieldValue<SceneMode>('mode');
    const promptSegments = useFieldValue<PromptSegment[] | undefined>('promptSegments') ?? [];
    const warmUpPrompt = useFieldValue<Scene['warmUpPrompt']>('warmUpPrompt');
    const titleSummarizePrompt = useFieldValue<Scene['titleSummarizePrompt']>('titleSummarizePrompt');
    const agents = useFieldValue<Scene['agents']>('agents');
    const chatAgent = useFieldValue<Scene['chatAgent']>('chatAgent');
    const scene = {
        ...form.getValues(),
        promptSegments,
        warmUpPrompt,
        titleSummarizePrompt,
        agents,
        chatAgent,
    };
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const selectedPromptSegment = selectedIndex === null
        ? undefined
        : promptSegments[selectedIndex];
    const deletePromptSegment = (index: number) => {
        form.setFieldValue(
            'promptSegments',
            promptSegments.filter((_, segmentIndex) => segmentIndex !== index),
        );
        setSelectedIndex(null);
    };

    return (
        <Stack gap="xs">
            <Group gap="xs">
                {promptSegments.length === 0 && (
                    <Text size="sm" c="dimmed">暂无 Prompt 片段</Text>
                )}
                <SortableBadgeList
                    items={promptSegments}
                    idOf={segment => segment.name}
                    disabled={mode !== 'edit'}
                    onReorder={(next, from, to) => {
                        form.setFieldValue('promptSegments', next);
                        setSelectedIndex(moveIndex({ index: selectedIndex, from, to }));
                    }}
                    renderBadge={(promptSegment, index) => (
                        <AgentBadge
                            name={promptSegment.name}
                            color={resolvePromptPlaceholderColor({
                                name: promptSegment.name,
                                colors,
                            })}
                            tooltip={promptSegment.value || '（空片段）'}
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
                            form.setFieldValue(
                                'promptSegments',
                                [
                                    ...promptSegments,
                                    {
                                        name: nextPromptSegmentName(promptSegments),
                                        value: '',
                                    },
                                ],
                            );
                            setSelectedIndex(promptSegments.length);
                        }}
                    >
                        <IconPlus size={16} />
                    </ActionIcon>
                )}
            </Group>
            {selectedPromptSegment && selectedIndex !== null && (
                <ItemPromptSegment
                    key={`${selectedPromptSegment.name}-${selectedIndex}`}
                    promptSegment={selectedPromptSegment}
                    promptSegments={promptSegments}
                    segments={segments}
                    colors={colors}
                    index={selectedIndex}
                    onChange={({ index, segment: value }) => form.setFieldValue(
                        'promptSegments',
                        promptSegments.map((segment, segmentIndex) =>
                            segmentIndex === index ? value : segment),
                    )}
                    onRename={({ index, name }) => form.setValues(
                        renamePromptSegment({ scene, index, name }),
                    )}
                    onDelete={deletePromptSegment}
                />
            )}
        </Stack>
    );
};
