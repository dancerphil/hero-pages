import { MultiSelect } from '@mantine/core';
import { ALL_TOOLS } from '@/agents/shared/ChatScene';

interface ToolOption {
    value: string;
    label: string;
}

interface Props {
    data: ToolOption[];
    value: string[];
    onChange: (value: string[]) => void;
}

// “全部”与具体工具互斥：选中“全部”时清空具体工具，反之选中具体工具时移除“全部”。
export const ToolSelect = ({ data, value, onChange }: Props) => {
    const handleChange = (next: string[]) => {
        if (value.includes(ALL_TOOLS)) {
            onChange(next.filter(item => item !== ALL_TOOLS));
            return;
        }
        if (next.includes(ALL_TOOLS)) {
            onChange([ALL_TOOLS]);
            return;
        }
        onChange(next);
    };
    return (
        <MultiSelect
            data={[{ value: ALL_TOOLS, label: '全部' }, ...data]}
            value={value}
            onChange={handleChange}
        />
    );
};
