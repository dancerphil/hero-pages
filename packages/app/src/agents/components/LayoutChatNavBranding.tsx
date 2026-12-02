import { type ReactNode } from 'react';
import { Box, Text } from '@mantine/core';
import c from './LayoutChatSidebar.module.css';

interface Props {
    icon: ReactNode;
    label: string;
}

// 侧边栏顶部的产品品牌行，纯展示、不可点击
export const NavBranding = ({ icon, label }: Props) => (
    <div className={c.item}>
        <Box
            bg="dark.9"
            c="white"
            w={32}
            h={32}
            bdrs="md"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
            {icon}
        </Box>
        <Text span fw={500} className={c.label}>{label}</Text>
    </div>
);
