import { Fragment } from 'react';
import { Text } from '@mantine/core';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';
import type { AgentConfig } from '@/agents/shared/ChatScene';
import { MessageHeader } from './DiscussionMessageHeader.js';
import { Message } from './DiscussionMessage.js';
import { ChatInput } from './DiscussionChatInput.js';
import { toDisplayMessages } from './DiscussionMessages.js';

interface Props {
    messages: DiscussionMessage[];
    agents: AgentConfig[];
    username?: string;
    running: boolean;
    chatAgent?: AgentConfig;
    onSend?: (text: string) => Promise<void>;
    inputDisabled?: boolean;
    inputDisabledPlaceholder?: string;
}

export const Discussion = ({ messages, agents, username, running, chatAgent, onSend, inputDisabled, inputDisabledPlaceholder }: Props) => {
    const displayMessages = toDisplayMessages(messages);
    return (
        <>
            {displayMessages.length === 0 && <Text c="dimmed" ta="center" py={48}>讨论尚未开始</Text>}
            {displayMessages.map((message, index) => (
                <Fragment key={message.id}>
                    <MessageHeader
                        message={message}
                        agents={agents}
                        username={username}
                        thinking={running && index === displayMessages.length - 1}
                    />
                    <Message message={message} />
                </Fragment>
            ))}
            {!running && chatAgent && onSend && (
                <ChatInput
                    chatAgentName={chatAgent.name}
                    onSend={onSend}
                    disabled={inputDisabled}
                    disabledPlaceholder={inputDisabledPlaceholder}
                />
            )}
        </>
    );
};
