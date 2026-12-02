import type { ReactNode } from 'react';
import { debounce } from 'lodash-es';
import { FormProvider, useFormContext } from '@hero-u/form-core';
import type { Scene } from '@/agents/shared/ChatScene';
import { apiUpdateScene } from '@/agents/api/scene';
import { setScenes } from '@/agents/regions/scenes';

export type SceneMode = 'read' | 'edit';

type SceneFormValues = Scene & {
    mode: SceneMode;
};

const syncScene = debounce(async (scene: Scene) => {
    const saved = await apiUpdateScene(scene);
    setScenes(items => items.map(value => value.uuid === saved.uuid ? saved : value));
}, 400);

interface Props {
    scene: Scene;
    mode: SceneMode;
    children: ReactNode;
}

const handleValuesChange = ({ mode, ...scene }: SceneFormValues) => {
    if (mode !== 'edit') return;
    setScenes(items => items.map(value => value.uuid === scene.uuid ? scene : value));
    syncScene(scene);
};

export const SceneFormProvider = ({ scene, mode, children }: Props) => (
    <FormProvider<SceneFormValues>
        initialValues={{ ...scene, mode }}
        onValuesChange={handleValuesChange}
    >
        {children}
    </FormProvider>
);

export const useSceneFormContext = () => useFormContext<Scene>();
