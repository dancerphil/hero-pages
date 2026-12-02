import { useState } from 'react';
import { useNavigate } from 'react-router';
import { IconPlayerPlay } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Button } from '@/agents/shared/UiCore';
import { apiStartDiscussion } from '@/agents/api/discussion';
import { APP_VARIANT } from '@/agents/constants/flag';
import { openLogin, useUser } from '@/agents/regions/auth';
import { useScenes } from '@/agents/regions/scenes';
import { useDiscussionDraft } from '@/agents/regions/discussionDraft';

export const ButtonStart = () => {
    const { sceneUuid, params } = useDiscussionDraft();
    const user = useUser();
    const navigate = useNavigate();
    const scenes = useScenes();
    const [submitting, setSubmitting] = useState(false);

    const scene = scenes.find(item => item.uuid === sceneUuid) ?? scenes[0];
    const blockedByAuth = APP_VARIANT === 'stock' && !user;

    const handleStart = async () => {
        if (blockedByAuth) {
            openLogin();
            return;
        }
        setSubmitting(true);
        try {
            const discussion = await apiStartDiscussion({ sceneUuid: scene.uuid, params });
            navigate(`/agents/discussion/${discussion.uuid}`);
        }
        catch (error) {
            notifications.show({
                color: 'red',
                message: `创建讨论失败：${error instanceof Error ? error.message : '请稍后重试'}`,
            });
        }
        finally {
            setSubmitting(false);
        }
    };

    return (
        <Button
            onClick={handleStart}
            disabled={submitting}
            disabledReason={submitting ? '正在创建讨论' : undefined}
            leftSection={<IconPlayerPlay size={16} />}
        >
            {blockedByAuth ? '登录以开始讨论' : '开始讨论'}
        </Button>
    );
};
