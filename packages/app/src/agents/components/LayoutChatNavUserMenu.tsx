import { type ReactNode } from 'react';
import { ActionIcon, Avatar, Group, type GroupProps, Menu, Stack, Text } from '@mantine/core';
import { IconLogout, IconSettings } from '@tabler/icons-react';
import { logout } from '@/agents/regions/auth';
import { NavColorScheme } from './LayoutChatNavColorScheme.js';

interface Props {
    name?: string;
    email?: string;
    // 覆盖下拉里默认的"头像+姓名"展示行，例如 power 应用的用户名编辑入口
    header?: ReactNode;
    // 应用自己的菜单项（stock：愿望单；power：设置），插在头部和主题切换之间
    children?: ReactNode;
}

export const UserAvatar = ({ name, size = 32 }: { name: string; size?: number }) => (
    <Avatar radius="md" size={size} name={name} color="gray">
        {name.slice(0, 2).toUpperCase()}
    </Avatar>
);

interface UserSummaryProps extends GroupProps {
    name: string;
    email?: string;
}

// 头像 + 姓名(+邮箱)，下拉默认头部用
const UserSummary = ({ name, email, px = 0, py = 0 }: UserSummaryProps) => (
    <Group gap={8} wrap="nowrap" flex={1} miw={0} px={px} py={py}>
        <UserAvatar name={name} />
        <Stack gap={0} flex={1} miw={0} align="flex-start" lh={1.25}>
            <Text size="sm" fw={500} truncate="end" w="100%">{name}</Text>
            {email && <Text size="xs" c="dimmed" truncate="end" w="100%">{email}</Text>}
        </Stack>
    </Group>
);

// 设置入口：吸顶操作栏的设置图标触发，下拉里放应用自己的菜单项 + 主题切换 + 登出
export const NavUserMenu = ({ name, email, header, children }: Props) => (
    <Menu width={240} position="bottom-end" offset={4}>
        <Menu.Target>
            <ActionIcon size="lg" variant="subtle" title="设置">
                <IconSettings size={20} />
            </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
            {(header || name) && (
                <Menu.Label p={0} fw="normal">
                    {header ?? <UserSummary name={name ?? ''} email={email} px="xs" py={6} />}
                </Menu.Label>
            )}
            {children}
            <NavColorScheme />
            {name && (
                <>
                    <Menu.Divider />
                    <Menu.Item leftSection={<IconLogout size={16} />} onClick={() => void logout()}>
                        登出
                    </Menu.Item>
                </>
            )}
        </Menu.Dropdown>
    </Menu>
);
