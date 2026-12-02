import type { BuiltinSegment, ParamsSegment } from '@/agents/shared/ChatScene';
import { APP_VARIANT } from './flag';

export const builtinSegmentOptions: { value: BuiltinSegment; label: string; tooltip: string }[] = [
    { value: '当前时间', label: '当前时间', tooltip: '讨论开始的时间' },
    { value: '当前省份交易时段', label: '当前省份交易时段', tooltip: '当前所选省份的交易时段' },
];

export const builtinSegmentTooltipOf = (name: string): string =>
    `(${builtinSegmentOptions.find(option => option.value === name)?.tooltip ?? name})`;

const variantParamsOptions: { value: ParamsSegment; label: string; tooltip: string }[] = APP_VARIANT === 'stock'
    ? [{ value: '股票', label: '股票', tooltip: '选择一支股票进行讨论' }]
    : [{ value: '省份', label: '省份', tooltip: '选择一个省份进行分析' }];

export const paramsSegmentOptions: { value: ParamsSegment; label: string; tooltip: string }[] = [
    { value: '模型id', label: '模型 ID', tooltip: '讨论使用的模型 ID' },
    ...variantParamsOptions,
    { value: '目标日期', label: '目标日期', tooltip: '选择一个日期' },
    { value: '目标日期段', label: '目标日期段', tooltip: '选择一个日期范围' },
];

export const paramsSegmentTooltipOf = (name: string): string =>
    `(${paramsSegmentOptions.find(option => option.value === name)?.tooltip ?? name})`;
