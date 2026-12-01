import type { LevelRow } from '@/shared/level';
import { createInterface } from './createInterface';

export const apiGetLevels = createInterface<void, LevelRow[]>('GET', '/api/levels');
export const apiGetLevel = createInterface<{ uuid: string }, LevelRow>('GET', '/api/levels/{uuid}');
export const apiPostLevel = createInterface<FormData, void>('POST', '/api/levels');
export const apiDeleteLevel = createInterface<{ uuid: string }, void>('DELETE', '/api/levels/{uuid}');
