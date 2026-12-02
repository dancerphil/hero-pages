import { DEFAULT_THEME } from '@mantine/core';

export const resolveColor = (value: string) => {
    if (!value) return;
    return value in DEFAULT_THEME.colors ? DEFAULT_THEME.colors[value][6] : value;
};
