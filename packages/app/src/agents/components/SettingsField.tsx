import { type ReactNode } from 'react';
import { Group, Text } from '@mantine/core';
import { IconHelp } from '@/agents/shared/UiIcons';

interface Props {
    label: ReactNode;
    help?: ReactNode;
    children: ReactNode;
}

export const SettingsField = ({ label, help, children }: Props) => (
    <div style={{ display: 'grid', gridTemplateColumns: '9rem minmax(0, 1fr)', gap: '1rem', alignItems: 'center' }}>
        <Group gap={4} wrap="nowrap">
            <Text size="sm" fw={500}>{label}</Text>
            {help && <IconHelp tooltip={help} />}
        </Group>
        {children}
    </div>
);
