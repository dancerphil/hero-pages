import { useState, type KeyboardEvent } from 'react';
import { useFieldValue } from '@hero-u/form-core';
import {
    type MantineColorName,
    type SegmentTextareaSegment,
} from '@hero-u/mantine';
import { ActionIcon, Badge, Group, Paper, Stack, TextInput } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import type { PromptSegment } from '@/agents/shared/ChatScene';
import { resolvePromptPlaceholderColor } from '@/agents/utils/promptTemplate';
import type { SceneMode } from './SceneConfigSceneFormContext';
import { TextareaPrompt } from './SceneConfigTextareaPrompt';

interface ChangePromptSegmentParameters {
    index: number;
    segment: PromptSegment;
}

interface RenamePromptSegmentParameters {
    index: number;
    name: string;
}

interface Props {
    promptSegment: PromptSegment;
    promptSegments: PromptSegment[];
    segments: readonly SegmentTextareaSegment[];
    colors: ReadonlyMap<string, MantineColorName>;
    index: number;
    onChange: (parameters: ChangePromptSegmentParameters) => void;
    onRename: (parameters: RenamePromptSegmentParameters) => void;
    onDelete: (index: number) => void;
}

interface NameErrorParameters {
    name: string;
    promptSegments: PromptSegment[];
    index: number;
}

const getNameError = ({
    name,
    promptSegments,
    index,
}: NameErrorParameters): string | undefined => {
    if (!name) return '名称不能为空';
    if (/[{}\r\n]/.test(name)) return '名称不能包含花括号或换行';
    if (promptSegments.some((segment, segmentIndex) =>
        segmentIndex !== index && segment.name === name)) return '名称不能重复';
};

export const ItemPromptSegment = ({
    promptSegment,
    promptSegments,
    segments,
    colors,
    index,
    onChange,
    onRename,
    onDelete,
}: Props) => {
    const mode = useFieldValue<SceneMode>('mode');
    const [name, setName] = useState(promptSegment.name);
    const [error, setError] = useState<string>();
    const color = resolvePromptPlaceholderColor({ name: promptSegment.name, colors });

    const saveName = () => {
        const nextName = name.trim();
        const nextError = getNameError({ name: nextName, promptSegments, index });
        setError(nextError);
        if (nextError) return;
        setName(nextName);
        onRename({ index, name: nextName });
    };
    const handleNameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') {
            setName(promptSegment.name);
            setError(undefined);
        }
    };

    return (
        <Paper withBorder p="sm">
            <Stack gap="xs">
                <Group justify="space-between" align="center" gap="xs" wrap="nowrap">
                    {mode === 'read' ? (
                        <Badge color={color} variant="light">{promptSegment.name}</Badge>
                    ) : (
                        <TextInput
                            flex={1}
                            value={name}
                            error={error}
                            onChange={(event) => {
                                setName(event.currentTarget.value);
                                setError(undefined);
                            }}
                            onBlur={saveName}
                            onKeyDown={handleNameKeyDown}
                        />
                    )}
                    {mode === 'edit' && (
                        <ActionIcon
                            color="red"
                            variant="subtle"
                            onClick={() => onDelete(index)}
                        >
                            <IconTrash size={16} />
                        </ActionIcon>
                    )}
                </Group>
                <TextareaPrompt
                    value={promptSegment.value}
                    segments={segments}
                    readOnly={mode === 'read'}
                    rows={3}
                    onChange={event => onChange({
                        index,
                        segment: { ...promptSegment, value: event.currentTarget.value },
                    })}
                />
            </Stack>
        </Paper>
    );
};
