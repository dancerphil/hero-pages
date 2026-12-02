/* eslint-disable max-lines */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useChat } from '@ai-sdk/react';
import { IconTrash } from '@tabler/icons-react';
import { ActionIcon, Badge, Group, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconHelp } from '@/agents/shared/UiIcons';
import { formatFullDateTime } from '@/agents/shared/UtilsDate';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';
import { resolveChatAgent } from '@/agents/shared/ChatAgent';
import { discussionTransport } from '@/agents/discussion/transport';
import { Discussion } from '@/agents/components/Discussion';
import { DiscussionHeader } from '@/agents/components/DiscussionHeader';
import { PageLayout } from '@/agents/components/PageLayout';
import { startAutoScroll } from '@/agents/utils/startAutoScroll';
import { apiDeleteDiscussion, apiGetDiscussion } from '@/agents/api/discussion';
import { type DiscussionWithOwner } from '@/agents/types/discussion';
import { APP_VARIANT } from '@/agents/constants/flag';
import { openLogin, useUser, useUserIsAdmin } from '@/agents/regions/auth';
import { loadDiscussionList } from '@/agents/regions/discussionList';

const metaParamNames = ['发起人', '发起人id', '模型id'];

const DiscussionMeta = ({ discussion }: { discussion: DiscussionWithOwner }) => {
    const username = discussion.username ?? '未知';
    const modelId = discussion.params['模型id'];
    const sceneParams = Object.entries(discussion.params).filter(
        ([name]) => !metaParamNames.includes(name),
    );
    return (
        <Group gap="xs">
            <Text size="sm" c="dimmed">
                {formatFullDateTime(discussion.createdAt)} 由 {username} 发起，模型：{modelId}
            </Text>
            {sceneParams.length > 0 && (
                <IconHelp
                    tooltip={(
                        <Stack gap={4}>
                            {sceneParams.map(([name, value]) => (
                                <Text key={name} size="sm">{name}：{value}</Text>
                            ))}
                        </Stack>
                    )}
                />
            )}
        </Group>
    );
};

export const DiscussionDetail = () => {
    const params = useParams();
    const uuid = String(params.uuid);
    const user = useUser();
    const isAdmin = useUserIsAdmin();
    const navigate = useNavigate();
    const [discussion, setDiscussion] = useState<DiscussionWithOwner>();

    const refetch = useCallback(async () => {
        setDiscussion(await apiGetDiscussion({ uuid }) as DiscussionWithOwner);
    }, [uuid]);

    const initialConnection = useRef<string | undefined>(undefined);
    const {
        messages,
        setMessages,
        sendMessage,
        resumeStream,
        status: chatStatus,
        error: chatError,
    } = useChat<DiscussionMessage>({
        id: uuid,
        transport: discussionTransport,
        onFinish: () => {
            void loadDiscussionList();
        },
        onError: () => void refetch(),
    });

    useEffect(
        () => {
            void apiGetDiscussion({ uuid }).then(result => setDiscussion(result as DiscussionWithOwner));
        },
        [uuid],
    );
    useEffect(
        () => {
            startAutoScroll();
        },
        [],
    );

    useEffect(
        () => {
            if (!discussion) return;
            setMessages(discussion.messages);
            if (initialConnection.current === uuid) return;
            initialConnection.current = uuid;
            void resumeStream().then(refetch);
        },
        [discussion, refetch, resumeStream, setMessages, uuid],
    );

    if (!discussion) {
        return (
            <PageLayout>
                <Text c="dimmed">加载中...</Text>
            </PageLayout>
        );
    }

    const running = chatStatus === 'submitted' || chatStatus === 'streaming';
    const chatAgent = resolveChatAgent(discussion.scene);
    const agents = [...discussion.scene.agents, chatAgent];

    const inputDisabled = APP_VARIANT === 'stock' && !user;
    const showChatInput = !running && Boolean(chatAgent);

    const handleSend = async (text: string) => {
        if (inputDisabled) {
            openLogin();
            return;
        }
        await sendMessage({ text });
    };

    const handleDelete = () => {
        modals.openConfirmModal({
            title: '确定要删除这个讨论吗？',
            children: <Text>此操作不可撤销。</Text>,
            labels: { confirm: '确定', cancel: '取消' },
            confirmProps: { color: 'red' },
            onConfirm: async () => {
                await apiDeleteDiscussion({ uuid });
                await loadDiscussionList();
                navigate('/agents');
            },
        });
    };

    return (
        <div id="scroll-container">
            <PageLayout paddingBottom={showChatInput ? 0 : undefined}>
                <DiscussionHeader
                    title={discussion.title}
                    badge={<Badge color="gray" variant="light">{discussion.username ?? '未知'}</Badge>}
                    meta={<DiscussionMeta discussion={discussion} />}
                    actions={isAdmin && (
                        <ActionIcon variant="subtle" color="red" size="lg" onClick={handleDelete}>
                            <IconTrash size={20} />
                        </ActionIcon>
                    )}
                />
                {chatError && <Text c="red">连接失败：{chatError.message}</Text>}
                <Discussion
                    messages={messages}
                    agents={agents}
                    username={discussion.username}
                    running={running}
                    chatAgent={chatAgent}
                    onSend={handleSend}
                    inputDisabled={inputDisabled}
                    inputDisabledPlaceholder="请先登录以追问"
                />
            </PageLayout>
            <div id="scroll-end" />
        </div>
    );
};
