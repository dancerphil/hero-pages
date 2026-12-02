import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { IconWaveSine } from '@tabler/icons-react';
import { ModalsProvider } from '@mantine/modals';
import { ModalAuth } from '@/components/Modal/ModalAuth';
import { userRegion } from '@/regions/user';
import { LayoutChat } from './components/LayoutChat';
import { Home } from './pages/Home';
import { DiscussionDetail } from './pages/DiscussionDetail';
import { PageSceneConfig } from './pages/SceneConfigPageSceneConfig';
import { closeAuthModal, useAuthModalOpened } from './regions/auth';
import { loadDiscussionList } from './regions/discussionList';
import { loadScenes } from './regions/scenes';
import './globals.css';

export const AppAgents = () => {
    const authModalOpened = useAuthModalOpened();

    useEffect(
        () => {
            loadDiscussionList();
            loadScenes();
        },
        [],
    );

    return (
        <ModalsProvider>
            <LayoutChat icon={<IconWaveSine size={16} />} label="AI 股票分析助手">
                <Routes>
                    <Route index element={<Home />} />
                    <Route path="discussion/:uuid" element={<DiscussionDetail />} />
                    <Route path="scene" element={<PageSceneConfig />} />
                    <Route path="*" element={<Navigate to="/agents" replace />} />
                </Routes>
            </LayoutChat>
            <ModalAuth
                opened={authModalOpened}
                onClose={closeAuthModal}
                onSuccess={(user) => {
                    userRegion.set(user);
                    closeAuthModal();
                }}
            />
        </ModalsProvider>
    );
};
