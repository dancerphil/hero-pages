import { Badge, Box, Group, Text } from '@mantine/core';
import { IconMessageCircle } from '@tabler/icons-react';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';
import type { AgentConfig } from '@/agents/shared/ChatScene';
import { resolveColor } from '@/agents/shared/UtilsColor';
import { IconHelp } from '@/agents/shared/UiIcons';
import c from './DiscussionMessageHeader.module.css';

interface Props {
    message: DiscussionMessage;
    agents: AgentConfig[];
    username?: string;
    thinking?: boolean;
}

export const MessageHeader = ({ message, agents, username, thinking }: Props) => {
    const agentName = message.metadata?.agentName;
    const displayName = agentName ?? username ?? '用户';
    const agent = agents.find(item => item.name === agentName);
    const color = agent?.color ?? 'gray';
    const agentColor = resolveColor(color);

    return (
        <Group gap="lg" mt={60} mb={10} wrap="nowrap">
            <Box
                c="white"
                w={32}
                h={32}
                fz="sm"
                fw={500}
                bdrs="50%"
                style={{
                    backgroundColor: agentColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}
            >
                {displayName.charAt(0)}
            </Box>
            <Group gap="xs" wrap="nowrap">
                <Text component="h3" fw={500}>{displayName}</Text>
                {agent && <IconHelp size={14} tooltip={agent.prompt} />}
                {thinking && (
                    <Badge leftSection={<IconMessageCircle size={12} className={c.pulse} />} variant="outline">
                        思考中...
                    </Badge>
                )}
            </Group>
        </Group>
    );
};
