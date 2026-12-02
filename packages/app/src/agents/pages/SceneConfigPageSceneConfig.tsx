import { useState } from 'react';
import { v4 } from 'uuid';
import { Group, Stack, Text } from '@mantine/core';
import { IconFileExport, IconFileImport, IconGitFork, IconTrash } from '@tabler/icons-react';
import { useSearchParams } from 'react-router';
import type { Scene } from '@/agents/shared/ChatScene';
import { Badge, Button } from '@/agents/shared/UiCore';
import { apiCreateScene, apiDeleteScene, apiUpdateScene } from '@/agents/api/scene';
import { PageLayout } from '@/agents/components/PageLayout';
import { useUser } from '@/agents/regions/auth';
import { loadScenes, setScenes, useScenes } from '@/agents/regions/scenes';
import { downloadScene } from '@/agents/utils/sceneTransfer';
import { useSceneImport } from '@/agents/utils/useSceneImport';
import { SceneDetail } from './SceneConfigSceneDetail';

const forkScene = (scene: Scene): Scene => ({ ...scene, uuid: v4(), name: `${scene.name} 副本`, cronTasks: [] });

export const PageSceneConfig = () => {
    const user = useUser();
    const scenes = useScenes();
    const [params, setParams] = useSearchParams();
    const isMine = (scene: Scene) => Boolean(user && scene.owner?.id === user.id);
    const scene = scenes.find(item => item.uuid === params.get('uuid'))
        ?? scenes.find(isMine)
        ?? scenes[0];
    const [revision, setRevision] = useState(0);
    const { inputRef, importFile } = useSceneImport(async (config) => {
        if (!scene) return;
        await apiUpdateScene({ ...config, uuid: scene.uuid });
        await loadScenes();
        setRevision(value => value + 1);
    });

    if (!scene) return null;

    const mine = isMine(scene);
    const handleCopy = async () => {
        const saved = await apiCreateScene(forkScene(scene));
        await loadScenes();
        setParams({ uuid: saved.uuid });
    };
    const handleDelete = async () => {
        await apiDeleteScene({ uuid: scene.uuid });
        setScenes(items => items.filter(item => item.uuid !== scene.uuid));
        setParams({});
    };

    return (
        <PageLayout>
            <Stack gap="md">
                <Group justify="space-between">
                    <Group gap="xs">
                        <Text size="xl" fw={600}>{scene.name}</Text>
                        <Badge color="gray" variant="light">{scene.owner?.username ?? '未知'}</Badge>
                    </Group>
                    <Group gap="xs">
                        <Button size="xs" variant="filled" leftSection={<IconGitFork size={16} />} onClick={handleCopy}>
                            复刻
                        </Button>
                        <Button size="xs" variant="filled" leftSection={<IconFileExport size={16} />} onClick={() => downloadScene(scene)}>
                            导出
                        </Button>
                        <Button size="xs" variant="filled" leftSection={<IconFileImport size={16} />} onClick={() => inputRef.current?.click()}>
                            导入覆盖
                        </Button>
                        <Button
                            size="xs"
                            color="red"
                            variant="filled"
                            leftSection={<IconTrash size={16} />}
                            disabled={!mine}
                            disabledReason={mine ? undefined : '你不能删除其他用户的场景'}
                            onClick={handleDelete}
                        >
                            删除
                        </Button>
                    </Group>
                </Group>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    onChange={(event) => {
                        void importFile(event.target.files?.[0]);
                        event.target.value = '';
                    }}
                />
                <SceneDetail key={`${scene.uuid}-${revision}`} item={scene} mode={mine ? 'edit' : 'read'} />
            </Stack>
        </PageLayout>
    );
};
