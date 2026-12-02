import { v4 } from 'uuid';
import { useNavigate } from 'react-router';
import { IconFileImport, IconFilePlus } from '@tabler/icons-react';
import { apiCreateScene } from '@/agents/api/scene';
import { loadScenes } from '@/agents/regions/scenes';
import { type SceneConfig } from '@/agents/utils/sceneTransfer';
import { useSceneImport } from '@/agents/utils/useSceneImport';
import { NavItem } from './LayoutChatNavItem';

const EMPTY_SCENE: SceneConfig = { name: '新场景', agents: [] };

export const NavSceneActions = () => {
    const navigate = useNavigate();
    const { inputRef, importFile } = useSceneImport(async (config) => {
        const scene = await apiCreateScene({ ...config, uuid: v4() });
        await loadScenes();
        navigate(`/agents/scene?uuid=${scene.uuid}`);
    });

    const handleCreate = async () => {
        const scene = await apiCreateScene({ ...EMPTY_SCENE, uuid: v4() });
        await loadScenes();
        navigate(`/agents/scene?uuid=${scene.uuid}`);
    };

    return (
        <>
            <NavItem icon={<IconFilePlus size={16} />} label="新建场景" onClick={handleCreate} />
            <NavItem icon={<IconFileImport size={16} />} label="导入场景" onClick={() => inputRef.current?.click()} />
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
        </>
    );
};
