import { useState } from 'react';
import { Badge, Group, Modal, Stack, Text } from '@mantine/core';
import { IconCircleX, IconLoader2, IconTool } from '@tabler/icons-react';
import type { DynamicToolUIPart, ToolUIPart } from 'ai';
import { toolChineseNameOf } from '@/agents/constants/tools';
import c from './DiscussionToolCall.module.css';

export interface ToolCallProps {
    toolCall: ToolUIPart | DynamicToolUIPart;
}

export const ToolCall = ({ toolCall }: ToolCallProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const toolName = 'toolName' in toolCall ? toolCall.toolName : toolCall.type.slice('tool-'.length);
    const toolChineseName = toolChineseNameOf(toolName);
    const error = toolCall.state === 'output-error' ? toolCall.errorText : undefined;
    const result = toolCall.state === 'output-available' ? toolCall.output : undefined;
    const isRunning = !['output-available', 'output-error', 'output-denied'].includes(toolCall.state);
    const color = error ? 'red' : undefined;
    const Icon = error ? IconCircleX : (isRunning ? IconLoader2 : IconTool);

    return (
        <>
            <Group gap="xs" wrap="nowrap">
                <Badge
                    variant="outline"
                    color={color}
                    leftSection={<Icon size={12} className={isRunning ? c.spin : undefined} />}
                    onClick={() => setIsOpen(true)}
                    className={c.badge}
                >
                    {toolChineseName}
                </Badge>
            </Group>

            <Modal opened={isOpen} onClose={() => setIsOpen(false)} title={`工具调用：${toolChineseName}`} size="lg">
                <Stack gap="md">
                    <div>
                        <Text component="h4" className={c.title}>参数</Text>
                        <pre className={c.pre}>{JSON.stringify(toolCall.input, null, 2)}</pre>
                    </div>

                    {error && (
                        <div>
                            <Text component="h4" className={`${c.title} ${c.errorTitle}`}>错误</Text>
                            <pre className={`${c.pre} ${c.errorPre}`}>{error}</pre>
                        </div>
                    )}

                    {result !== undefined && (
                        <div>
                            <Text component="h4" className={c.title}>结果</Text>
                            <pre className={c.pre}>{JSON.stringify(result, null, 2)}</pre>
                        </div>
                    )}
                </Stack>
            </Modal>
        </>
    );
};
