import { useRef } from 'react';
import { notifications } from '@mantine/notifications';
import { readSceneFile, type SceneConfig } from './sceneTransfer';

// 统一的场景导入流程：文件选择 → 读取解析 → onConfig 决定如何应用
export const useSceneImport = (onConfig: (config: SceneConfig) => void | Promise<void>) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const importFile = async (file: File | undefined) => {
        if (!file) return;
        try {
            await onConfig(await readSceneFile(file));
        }
        catch (error) {
            notifications.show({
                color: 'red',
                message: `导入失败：${error instanceof Error ? error.message : '请稍后重试'}`,
            });
        }
    };

    return { inputRef, importFile };
};
