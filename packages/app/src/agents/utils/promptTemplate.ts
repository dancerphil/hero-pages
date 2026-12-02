import {
    MANTINE_COLOR_ROTATE,
    type MantineColorName,
} from '@hero-u/mantine';
import type { Scene } from '@/agents/shared/ChatScene';
import { defaultPromptInterpolate } from '@/agents/constants/promptInterpolate';

export type PromptTemplatePart = {
    type: 'text';
    value: string;
} | {
    type: 'placeholder';
    name: string;
    value: string;
};

export const splitPromptTemplate = (value: string): PromptTemplatePart[] => {
    const parts: PromptTemplatePart[] = [];
    let offset = 0;

    for (const match of value.matchAll(defaultPromptInterpolate)) {
        const index = match.index;
        if (index > offset) parts.push({ type: 'text', value: value.slice(offset, index) });
        parts.push({ type: 'placeholder', name: match[1], value: match[0] });
        offset = index + match[0].length;
    }

    if (offset < value.length) parts.push({ type: 'text', value: value.slice(offset) });
    return parts;
};

interface PromptPlaceholderColorMapParameters {
    scene: Scene;
    variableNames?: readonly string[];
}

export const createPromptPlaceholderColorMap = ({
    scene,
    variableNames = [],
}: PromptPlaceholderColorMapParameters): ReadonlyMap<string, MantineColorName> => {
    const names = new Set(variableNames);
    scene.builtinSegments?.forEach(name => names.add(name));
    scene.paramsSegments?.forEach(name => names.add(name));
    scene.promptSegments?.forEach(segment => names.add(segment.name));

    return new Map(
        [...names].map((name, index) => [
            name,
            MANTINE_COLOR_ROTATE[index % MANTINE_COLOR_ROTATE.length],
        ] as const),
    );
};

interface PromptPlaceholderColorParameters {
    name: string;
    colors: ReadonlyMap<string, MantineColorName>;
}

export const resolvePromptPlaceholderColor = ({
    name,
    colors,
}: PromptPlaceholderColorParameters): MantineColorName => {
    const assigned = colors.get(name);
    if (assigned) return assigned;

    let hash = 0;
    for (const character of name) hash = (hash * 31 + character.codePointAt(0)) >>> 0;
    return MANTINE_COLOR_ROTATE[hash % MANTINE_COLOR_ROTATE.length];
};

interface ReplacePromptPlaceholderParameters {
    value?: string;
    oldName: string;
    name: string;
}

const replacePromptPlaceholder = ({ value, oldName, name }: ReplacePromptPlaceholderParameters) =>
    value?.replace(defaultPromptInterpolate, (match, placeholderName) =>
        placeholderName === oldName ? `{{${name}}}` : match);

interface RenamePromptSegmentParameters {
    scene: Scene;
    index: number;
    name: string;
}

export const renamePromptSegment = ({ scene, index, name }: RenamePromptSegmentParameters): Scene => {
    const oldName = scene.promptSegments?.[index]?.name;
    if (!oldName || oldName === name) return scene;

    return {
        ...scene,
        warmUpPrompt: replacePromptPlaceholder({ value: scene.warmUpPrompt, oldName, name }),
        titleSummarizePrompt: replacePromptPlaceholder({ value: scene.titleSummarizePrompt, oldName, name }),
        promptSegments: scene.promptSegments?.map((segment, segmentIndex) => {
            return {
                ...segment,
                name: segmentIndex === index ? name : segment.name,
                value: replacePromptPlaceholder({ value: segment.value, oldName, name }) ?? '',
            };
        }),
        agents: scene.agents.map(agent => ({
            ...agent,
            prompt: replacePromptPlaceholder({ value: agent.prompt, oldName, name }) ?? '',
        })),
        chatAgent: scene.chatAgent?.prompt !== undefined
            ? {
                    ...scene.chatAgent,
                    prompt: replacePromptPlaceholder({ value: scene.chatAgent.prompt, oldName, name }),
                }
            : scene.chatAgent,
    };
};
