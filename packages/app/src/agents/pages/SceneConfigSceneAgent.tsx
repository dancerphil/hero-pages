import {
    ColorSelect,
    type MantineColorName,
    type SegmentTextareaSegment,
} from '@hero-u/mantine';
import { useFieldValue } from '@hero-u/form-core';
import { ActionIcon, Group, Paper, Stack, Text, TextInput } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import type { AgentConfig } from '@/agents/shared/ChatScene';
import { SettingsField } from '@/agents/components/SettingsField';
import { ToolSelect } from '@/agents/components/ToolSelect';
import { toolChineseNameOf } from '@/agents/constants/tools';
import type { SceneMode } from './SceneConfigSceneFormContext';
import { TextareaPrompt } from './SceneConfigTextareaPrompt';

interface Props {
    agent: AgentConfig;
    tools: [string, string][];
    segments: readonly SegmentTextareaSegment[];
    onChange: (patch: Partial<AgentConfig>) => void;
    onDelete?: () => void;
}

export const SceneAgent = ({
    agent,
    tools,
    segments,
    onChange,
    onDelete,
}: Props) => {
    const mode = useFieldValue<SceneMode>('mode');
    return (
        <Paper withBorder p="sm">
            <Stack gap="xs">
                <SettingsField label="名称">
                    {mode === 'read' ? <Text>{agent.name} · {agent.color ?? '无颜色'}</Text> : (
                        <Group gap="xs" wrap="nowrap">
                            <ColorSelect
                                value={agent.color ?? 'blue'}
                                onChange={color => onChange({ color: color as MantineColorName })}
                            />
                            <TextInput
                                flex={1}
                                value={agent.name}
                                onChange={event => onChange({ name: event.currentTarget.value })}
                            />
                            {onDelete && (
                                <ActionIcon variant="subtle" color="red" onClick={onDelete}>
                                    <IconTrash size={16} />
                                </ActionIcon>
                            )}
                        </Group>
                    )}
                </SettingsField>
                <SettingsField label="Prompt">
                    <TextareaPrompt
                        value={agent.prompt}
                        segments={segments}
                        readOnly={mode === 'read'}
                        rows={3}
                        onChange={event => onChange({ prompt: event.currentTarget.value })}
                    />
                </SettingsField>
                <SettingsField label="工具">
                    {mode === 'read' ? (
                        <Text>{agent.toolNames?.map(toolChineseNameOf).join('、') || '无'}</Text>
                    ) : (
                        <ToolSelect
                            data={tools.map(([value, label]) => ({ value, label }))}
                            value={agent.toolNames ?? []}
                            onChange={toolNames => onChange({ toolNames })}
                        />
                    )}
                </SettingsField>
            </Stack>
        </Paper>
    );
};
