import { useNavigate } from 'react-router';
import { Menu } from '@mantine/core';
import { IconLogin, IconSettings } from '@tabler/icons-react';
import { openLogin, useUser } from '@/agents/regions/auth';
import { APP_VARIANT } from '@/agents/constants/flag';
import { NavUserMenu } from './LayoutChatNavUserMenu';

const UserMenuItems = () => {
    const navigate = useNavigate();
    return (
        <Menu.Item leftSection={<IconSettings size={16} />} onClick={() => navigate('/agents/scene')}>
            场景配置
        </Menu.Item>
    );
};

export function ButtonSettings() {
    const user = useUser();
    const power = APP_VARIANT === 'power';

    return (
        <NavUserMenu
            name={user?.username}
            email={user?.email ?? undefined}
        >
            {!power && !user && (
                <Menu.Item leftSection={<IconLogin size={16} />} onClick={openLogin}>
                    登录
                </Menu.Item>
            )}
            <UserMenuItems />
        </NavUserMenu>
    );
}
