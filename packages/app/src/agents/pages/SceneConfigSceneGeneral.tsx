import { useFieldValue } from '@hero-u/form-core';
import { Text, TextInput } from '@mantine/core';
import type { Scene } from '@/agents/shared/ChatScene';
import { SettingsField } from '@/agents/components/SettingsField';
import { useSceneFormContext, type SceneMode } from './SceneConfigSceneFormContext';

export const SceneGeneral = () => {
    const form = useSceneFormContext();
    const mode = useFieldValue<SceneMode>('mode');
    const name = useFieldValue<Scene['name']>('name');

    return (
        <>
            <SettingsField label="名称">
                {mode === 'read' ? <Text>{name}</Text> : (
                    <TextInput
                        value={name}
                        onChange={event => form.setFieldValue('name', event.currentTarget.value)}
                    />
                )}
            </SettingsField>
        </>
    );
};
