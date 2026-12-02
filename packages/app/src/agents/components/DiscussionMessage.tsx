import { Stack } from '@mantine/core';
import { Markdown } from '@hero-u/mantine';
import { isDynamicToolUIPart, isToolUIPart } from 'ai';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';
import { Reasoning } from './DiscussionReasoning.js';
import { ToolCall } from './DiscussionToolCall.js';

interface Props {
    message: DiscussionMessage;
}

export const Message = ({ message }: Props) => {
    const { parts } = message;

    return (
        <Stack gap="xs" mt="xs" lh={1.625}>
            {parts.map((part, index) => {
                if (part.type === 'text') {
                    return <Markdown key={index}>{part.text}</Markdown>;
                }
                if (part.type === 'reasoning') {
                    return <Reasoning key={index} text={part.text} done={part.state === 'done'} />;
                }
                if (isToolUIPart(part) || isDynamicToolUIPart(part)) {
                    return <ToolCall key={index} toolCall={part} />;
                }
                return null;
            })}
        </Stack>
    );
};
