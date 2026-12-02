import type { ReactNode } from 'react';
import { Box, Group } from '@mantine/core';
import { DateInput, DatePickerInput } from '@mantine/dates';
import { ModelSelect } from '@hero-u/mantine';
import { useFieldValue, useFormContext } from '@hero-u/form-core';
import type { ParamsSegment } from '@/agents/shared/ChatScene';
import { defaultModelId } from '@/agents/shared/AiGeneratedModels';
import { models, providerDescription } from '@/agents/ai/models';
import { StockSelect } from './SelectStockSelect';
import { PowerAnalysisFields } from './SelectPowerAnalysisFields';

interface FormParamsProps {
    leading: ReactNode;
    path: (string | number)[];
}

const DATE_FORMAT = 'YYYY-MM-DD';

const ParamField = ({ name, path }: { name: ParamsSegment; path: (string | number)[] }) => {
    const form = useFormContext();
    const fieldPath = [...path, name];
    const value = useFieldValue<string>(fieldPath);
    const setValue = (value: string) => form.setFieldValue(fieldPath, value);

    switch (name) {
        case '股票': {
            return <StockSelect path={fieldPath} />;
        }
        case '省份': {
            return <PowerAnalysisFields path={fieldPath} />;
        }
        case '模型id': {
            return (
                <ModelSelect
                    value={value ?? defaultModelId}
                    onChange={(next) => {
                        // 选中默认模型则存为 undefined，语义为“系统默认”，便于后续 defaultModelId 变更无需逐个改
                        form.setFieldValue(fieldPath, next === defaultModelId ? undefined : next);
                    }}
                    options={models}
                    providerDescription={providerDescription}
                    placeholder="选择 AI 模型..."
                />
            );
        }
        case '目标日期': {
            return (
                <DateInput
                    value={value ?? null}
                    valueFormat={DATE_FORMAT}
                    onChange={(next) => {
                        if (next) setValue(next);
                    }}
                    placeholder="选择日期..."
                />
            );
        }
        case '目标日期段': {
            const [start, end] = value ? value.split('~') : [];
            return (
                <DatePickerInput
                    type="range"
                    valueFormat={DATE_FORMAT}
                    value={[start ?? null, end ?? null]}
                    onChange={(range) => {
                        const [nextStart, nextEnd] = range;
                        if (nextStart && nextEnd) setValue(`${nextStart}~${nextEnd}`);
                    }}
                    placeholder="选择日期范围..."
                />
            );
        }
    }
    return null;
};

export const FormParams = ({ leading, path }: FormParamsProps) => {
    const paramsSegments = useFieldValue<ParamsSegment[]>('paramsSegments') ?? [];

    return (
        <Group gap="md" wrap="wrap" align="flex-start" flex={1}>
            <Box flex={1}>{leading}</Box>
            {paramsSegments.map(name => (
                <Box key={name} flex={1}>
                    <ParamField name={name} path={path} />
                </Box>
            ))}
        </Group>
    );
};
