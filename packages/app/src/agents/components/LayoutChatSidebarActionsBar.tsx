import { ActionIcon, Group } from '@mantine/core';
import { IconLayoutSidebar, IconPlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { Beta } from '@/agents/shared/UiBeta';
import { APP_VARIANT } from '@/agents/constants/flag';
import { toggleSidebar } from './LayoutChatSidebarRegion';
import { ButtonSettings } from './LayoutChatButtonSettings';

// 吸顶操作栏：侧边栏折叠开关 + 新建（导航到首页）入口 + 设置入口，盖在主内容区顶部
export const SidebarActionsBar = () => {
    const navigate = useNavigate();
    return (
        <Group pos="sticky" top={0} justify="space-between" align="flex-start" p="md">
            <Group gap="xs" wrap="nowrap">
                <ActionIcon size="lg" variant="subtle" onClick={toggleSidebar}>
                    <IconLayoutSidebar size={20} />
                </ActionIcon>
                {APP_VARIANT === 'power' && <Beta />}
            </Group>
            <Group gap="xs" wrap="nowrap">
                <ActionIcon size="lg" variant="subtle" onClick={() => navigate('/agents')}>
                    <IconPlus size={20} />
                </ActionIcon>
                <ButtonSettings />
            </Group>
        </Group>
    );
};
