import { type ReactNode } from 'react';
import { Box, Group, Text } from '@mantine/core';

interface Props {
    title: ReactNode;
    badge?: ReactNode;
    meta?: ReactNode;
    actions?: ReactNode;
}

// discussion 详情页顶部的标题行：标题 + 可选的 owner 徽章，其下一行灰色元信息，右侧可放管理类操作（如删除）
export const DiscussionHeader = ({ title, badge, meta, actions }: Props) => (
    <Group align="flex-start" justify="space-between" gap="md" wrap="nowrap">
        <Box>
            <Group gap="xs" align="center">
                <Text component="h1" size="xl" fw={700}>{title}</Text>
                {badge}
            </Group>
            {meta}
        </Box>
        {actions}
    </Group>
);
