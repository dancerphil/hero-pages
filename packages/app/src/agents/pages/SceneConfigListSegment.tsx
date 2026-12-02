import { useFieldValue } from '@hero-u/form-core';
import type { MantineColorName } from '@hero-u/mantine';
import { Group } from '@mantine/core';
import { AgentBadge } from '@/agents/components/AgentBadge';
import { resolvePromptPlaceholderColor } from '@/agents/utils/promptTemplate';
import { useSceneFormContext, type SceneMode } from './SceneConfigSceneFormContext';

interface Props {
    field: 'builtinSegments' | 'paramsSegments';
    options: { value: string; label: string; tooltip: string }[];
    colors: ReadonlyMap<string, MantineColorName>;
}

// 固定可选值的参数徽章列表：点击开关，亮色 filled 表示开启，灰色 light 表示关闭
export const ListSegment = ({ field, options, colors }: Props) => {
    const form = useSceneFormContext();
    const mode = useFieldValue<SceneMode>('mode');
    const segments = useFieldValue<string[]>(field) ?? [];

    return (
        <Group gap="xs">
            {options.map((option) => {
                const enabled = segments.includes(option.value);
                return (
                    <AgentBadge
                        key={option.value}
                        name={option.label}
                        color={enabled
                            ? resolvePromptPlaceholderColor({ name: option.value, colors })
                            : 'gray'}
                        tooltip={`(${option.tooltip})`}
                        selected={enabled}
                        onClick={mode === 'edit' ? () => {
                            form.setFieldValue(
                                field,
                                enabled
                                    ? segments.filter(name => name !== option.value)
                                    : [...segments, option.value],
                            );
                        } : undefined}
                    />
                );
            })}
        </Group>
    );
};
