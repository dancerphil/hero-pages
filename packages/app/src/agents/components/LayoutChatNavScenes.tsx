import { Fragment } from 'react';
import { Box } from '@mantine/core';
import { Link, useSearchParams } from 'react-router';
import type { Scene } from '@/agents/shared/ChatScene';
import { useUser } from '@/agents/regions/auth';
import { useScenes } from '@/agents/regions/scenes';
import { NavItem } from './LayoutChatNavItem';

export const NavScenesList = () => {
    const user = useUser();
    const scenes = useScenes();
    const [params] = useSearchParams();
    const isMine = (scene: Scene) => Boolean(user && scene.owner?.id === user.id);
    const mine = scenes.filter(isMine);
    const other = scenes.filter(scene => !isMine(scene));
    const all = [...mine, ...other];
    const requestedUuid = params.get('uuid');
    const activeUuid = all.find(scene => scene.uuid === requestedUuid)?.uuid ?? all[0]?.uuid;
    const groups: [string, Scene[]][] = [['我的场景', mine], ['其他场景', other]];

    return groups.map(([label, items]) => (
        <Fragment key={label}>
            <Box mt="lg" mb={2} mx="xs" px="sm" c="dimmed" fz="xs" fw={500}>{label}</Box>
            {items.map(scene => (
                <NavItem
                    key={scene.uuid}
                    active={scene.uuid === activeUuid}
                    label={scene.name}
                    component={Link}
                    to={`/agents/scene?uuid=${scene.uuid}`}
                />
            ))}
        </Fragment>
    ));
};
