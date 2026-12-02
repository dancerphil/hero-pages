import { createRegion } from 'region-react';
import type { Scene } from '@/agents/shared/ChatScene';
import { apiListScenes } from '@/agents/api/scene';

const scenesRegion = createRegion<Scene[]>([]);

export const useScenes = scenesRegion.useValue;
export const getScenes = scenesRegion.getValue;
export const setScenes = scenesRegion.set;
export const loadScenes = scenesRegion.loadBy(apiListScenes);

export const getScene = (uuid: string) => getScenes().find(item => item.uuid === uuid);
