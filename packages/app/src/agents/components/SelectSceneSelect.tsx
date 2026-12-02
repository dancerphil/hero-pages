import { Combobox, InputBase, Text, useCombobox } from '@mantine/core';
import { setDiscussionDraft, useDiscussionDraft } from '@/agents/regions/discussionDraft';
import { useScenes } from '@/agents/regions/scenes';

const handleChange = (sceneUuid: string | null) => {
    if (sceneUuid) {
        setDiscussionDraft(draft => ({ ...draft, sceneUuid }));
    }
};

export const SceneSelect = () => {
    const { sceneUuid } = useDiscussionDraft();
    const scenes = useScenes();
    const scene = scenes.find(item => item.uuid === sceneUuid) ?? scenes[0];
    const combobox = useCombobox();

    if (!scene) {
        return null;
    }

    const displayValue = <Text component="span" size="sm">{scene.name}</Text>;

    const options = scenes.map(item => (
        <Combobox.Option key={item.uuid} value={item.uuid}>
            <Text component="span" size="sm">{item.name}</Text>
        </Combobox.Option>
    ));

    return (
        <Combobox
            store={combobox}
            onOptionSubmit={(value) => {
                handleChange(value);
                combobox.closeDropdown();
            }}
        >
            <Combobox.Target>
                <InputBase
                    component="button"
                    type="button"
                    pointer
                    rightSection={<Combobox.Chevron />}
                    onClick={() => combobox.toggleDropdown()}
                >
                    {displayValue}
                </InputBase>
            </Combobox.Target>

            <Combobox.Dropdown>
                <Combobox.Options>{options}</Combobox.Options>
            </Combobox.Dropdown>
        </Combobox>
    );
};
