import { Select } from '@mantine/core';
import { useFieldValue, useFormContext } from '@hero-u/form-core';
import { provinceCodes } from '@/agents/shared/ChatProvinces';
import { setPreferences } from '@/agents/regions/preferences';

interface PowerAnalysisFieldsProps {
    path: (string | number)[];
}

// 电力分析只选择省份，用户和交割日期始终使用全部范围。
export const PowerAnalysisFields = ({ path }: PowerAnalysisFieldsProps) => {
    const form = useFormContext();
    const value = useFieldValue<string>(path);

    const handleProvinceChange = (province: string | null) => {
        if (!province) return;
        setPreferences({ province });
        form.setFieldValue(path, province);
    };

    return (
        <Select
            data={Object.keys(provinceCodes)}
            value={value ?? null}
            placeholder="选择省份..."
            onChange={handleProvinceChange}
        />
    );
};
