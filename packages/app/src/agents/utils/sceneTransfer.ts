import type { Scene } from '@/agents/shared/ChatScene';

export type SceneConfig = Omit<Scene, 'uuid' | 'owner'>;

export const downloadScene = (scene: Scene) => {
    const { uuid, owner, ...config } = scene;
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scene.name}.json`;
    document.body.append(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
};

export const readSceneFile = async (file: File): Promise<SceneConfig> => {
    const text = await file.text();
    const config = JSON.parse(text) as SceneConfig;
    if (typeof config.name !== 'string' || !Array.isArray(config.agents)) {
        throw new TypeError('无效的场景配置文件');
    }
    return config;
};
