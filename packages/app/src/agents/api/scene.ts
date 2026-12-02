import type { Scene } from '@/agents/shared/ChatScene';
import { createInterface } from '@/api/createInterface';

interface ParamsDeleteScene {
    uuid: string;
}

export const apiListScenes = createInterface<void, Scene[]>('GET', '/api/scenes');
export const apiCreateScene = createInterface<Scene, Scene>('POST', '/api/scenes');
export const apiUpdateScene = createInterface<Scene, Scene>('PUT', '/api/scenes/{uuid}');
export const apiDeleteScene = createInterface<ParamsDeleteScene, string>('DELETE', '/api/scenes/{uuid}');
