import { useState } from 'react';
import { Avatar, Box, Button, Menu, Stack, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import type { RouteObject } from 'react-router';
import { matchPath, useLocation, useNavigate } from 'react-router';
import { ModalAuth } from '@/components/Modal/ModalAuth';
import { avatarSrc } from '@/utils/avatar';
import { logout, userRegion } from '@/regions/user';
import { sitemapIcons } from './sitemapIcons';

const sitemapGridStyle = { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'var(--mantine-spacing-xs)' };

export function MenuNav(props: { routes: RouteObject[] }) {
    const user = userRegion.useValue();
    const { pathname } = useLocation();
    const [authOpened, setAuthOpened] = useState(false);
    const [menuOpened, setMenuOpened] = useState(false);
    const navigate = useNavigate();

    const sitemap = props.routes.map((route) => {
        const segment = route.index ? '' : (route.path ?? '').split('/')[0];
        return { path: `/${segment}`, name: segment || '首页', Icon: sitemapIcons[segment] };
    });

    if (matchPath('/read/:uuid', pathname)) {
        return null;
    }

    return (
        <>
            <Box pos="fixed" top={12} left={12}>
                <Menu position="bottom-start" opened={menuOpened} onChange={setMenuOpened}>
                    <Menu.Target>
                        {user?.email ? (
                            <UnstyledButton aria-label="菜单">
                                <Avatar src={avatarSrc({ uid: user.uid, avatarUpdatedAt: user.avatar_updated_at })}>
                                    {user.username.charAt(0).toUpperCase()}
                                </Avatar>
                            </UnstyledButton>
                        ) : (
                            <Button variant="default">登录</Button>
                        )}
                    </Menu.Target>
                    <Menu.Dropdown w={296}>
                        {user?.email ? (
                            <>
                                <Menu.Label>{user.username}</Menu.Label>
                                <Menu.Label>{user.email}</Menu.Label>
                                <Menu.Item onClick={logout}>退出</Menu.Item>
                            </>
                        ) : (
                            <Menu.Item onClick={() => setAuthOpened(true)}>登录 / 注册</Menu.Item>
                        )}
                        <Menu.Divider />
                        <Box display="grid" p="xs" style={sitemapGridStyle}>
                            {sitemap.map(({ path, name, Icon }) => (
                                <UnstyledButton
                                    key={path}
                                    onClick={() => {
                                        navigate(path);
                                        setMenuOpened(false);
                                    }}
                                    style={{ overflow: 'hidden' }}
                                >
                                    <Stack w="100%" gap={6} align="center">
                                        <ThemeIcon size={52} radius="lg" variant="light">
                                            <Icon size={26} stroke={1.5} />
                                        </ThemeIcon>
                                        <Text w={44} size="xs" ta="center" truncate="end">{name}</Text>
                                    </Stack>
                                </UnstyledButton>
                            ))}
                        </Box>
                    </Menu.Dropdown>
                </Menu>
            </Box>
            <ModalAuth
                opened={authOpened}
                onClose={() => setAuthOpened(false)}
                onSuccess={(next) => {
                    userRegion.set(next);
                    setAuthOpened(false);
                }}
            />
        </>
    );
}
