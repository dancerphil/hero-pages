import { useFieldValue } from '@hero-u/form-core';
import { Stack } from '@mantine/core';
import type { Scene } from '@/agents/shared/ChatScene';
import { APP_VARIANT } from '@/agents/constants/flag';
import {
    builtinSegmentOptions,
    builtinSegmentTooltipOf,
    paramsSegmentOptions,
    paramsSegmentTooltipOf,
} from '@/agents/constants/paramsSegments';
import { toolOptionsByVariant } from '@/agents/constants/tools';
import { SettingsField } from '@/agents/components/SettingsField';
import { createPromptPlaceholderColorMap } from '@/agents/utils/promptTemplate';
import { ListSegment } from './SceneConfigListSegment';
import { ListPromptSegment } from './SceneConfigListPromptSegment';
import { ListSceneAgent } from './SceneConfigListSceneAgent';
import { SceneChatAgent } from './SceneConfigSceneChatAgent';
import {
    SceneFormProvider,
    useSceneFormContext,
    type SceneMode,
} from './SceneConfigSceneFormContext';
import { SceneGeneral } from './SceneConfigSceneGeneral';
import { TextareaPrompt } from './SceneConfigTextareaPrompt';

interface Props {
    item: Scene;
    mode: SceneMode;
}

const tools = toolOptionsByVariant[APP_VARIANT];

const SceneDetailForm = () => {
    const form = useSceneFormContext();
    const mode = useFieldValue<SceneMode>('mode');
    const warmUpPrompt = useFieldValue<Scene['warmUpPrompt']>('warmUpPrompt');
    const titleSummarizePrompt = useFieldValue<Scene['titleSummarizePrompt']>('titleSummarizePrompt');
    const paramsSegments = useFieldValue<Scene['paramsSegments']>('paramsSegments');
    const builtinSegments = useFieldValue<Scene['builtinSegments']>('builtinSegments');
    const promptSegments = useFieldValue<Scene['promptSegments']>('promptSegments');
    const agents = useFieldValue<Scene['agents']>('agents');
    const scene = {
        ...form.getValues(),
        warmUpPrompt,
        titleSummarizePrompt,
        builtinSegments,
        paramsSegments,
        promptSegments,
        agents,
    };
    const promptPlaceholderColors = createPromptPlaceholderColorMap({ scene });
    const segments = [
        ...(scene.builtinSegments ?? []).map(name => ({
            name,
            value: builtinSegmentTooltipOf(name),
        })),
        ...(scene.paramsSegments ?? []).map(name => ({
            name,
            value: paramsSegmentTooltipOf(name),
        })),
        ...(scene.promptSegments ?? []),
    ];

    return (
        <Stack mt="md">
            <SceneGeneral />
            <SettingsField
                label="内置参数"
                help="系统自动注入的变量，内置参数和 Prompt 片段都可以在其他 Prompt 中引用"
            >
                <ListSegment
                    field="builtinSegments"
                    options={builtinSegmentOptions}
                    colors={promptPlaceholderColors}
                />
            </SettingsField>
            <SettingsField
                label="输入参数"
                help="发起讨论时选择或填写的参数，内置参数和 Prompt 片段都可以在其他 Prompt 中引用"
            >
                <ListSegment
                    field="paramsSegments"
                    options={paramsSegmentOptions}
                    colors={promptPlaceholderColors}
                />
            </SettingsField>
            <SettingsField
                label="Prompt 片段"
                help="一段可以重复引用的 Prompt，内置参数和 Prompt 片段都可以在其他 Prompt 中引用"
            >
                <ListPromptSegment segments={segments} colors={promptPlaceholderColors} />
            </SettingsField>
            <SettingsField
                label="预热 Prompt"
                help="说明此次讨论的主题，需要达到的目标，所有智能体可见"
            >
                <TextareaPrompt
                    value={warmUpPrompt}
                    segments={segments}
                    readOnly={mode === 'read'}
                    onChange={event => form.setFieldValue(
                        'warmUpPrompt',
                        event.currentTarget.value || undefined,
                    )}
                />
            </SettingsField>
            <SettingsField
                label="智能体"
                help="你可以定义不同的智能体，并为它们配置工具，一般来说，你需要多个智能体得到各自的阶段性结论，然后由一个智能体做出最终的决定"
            >
                <ListSceneAgent tools={tools} segments={segments} />
            </SettingsField>
            <SettingsField
                label="标题总结 Prompt"
                help="用于生成讨论标题，可以方便查找，智能体不可见"
            >
                <TextareaPrompt
                    value={titleSummarizePrompt}
                    segments={segments}
                    readOnly={mode === 'read'}
                    onChange={event => form.setFieldValue(
                        'titleSummarizePrompt',
                        event.currentTarget.value || undefined,
                    )}
                />
            </SettingsField>
            <SettingsField
                label="追问智能体"
                help="在讨论结束后，你可以和追问智能体继续对话"
            >
                <SceneChatAgent tools={tools} segments={segments} />
            </SettingsField>
        </Stack>
    );
};

export const SceneDetail = ({ item, mode }: Props) => (
    <SceneFormProvider scene={item} mode={mode}>
        <SceneDetailForm />
    </SceneFormProvider>
);
