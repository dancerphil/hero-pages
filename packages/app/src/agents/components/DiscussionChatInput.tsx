import { useState, useRef, type KeyboardEvent } from 'react';
import { ActionIcon, Box, Textarea } from '@mantine/core';
import { IconSend } from '@tabler/icons-react';

interface Props {
    chatAgentName: string;
    onSend: (text: string) => Promise<void>;
    // 应用侧的额外限制（如 stock 要求登录），禁用时展示 disabledPlaceholder
    disabled?: boolean;
    disabledPlaceholder?: string;
}

export const ChatInput = ({ chatAgentName, onSend, disabled, disabledPlaceholder }: Props) => {
    const [value, setValue] = useState('');
    const [pending, setPending] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSend = async () => {
        const text = value.trim();
        if (!text || pending) return;

        setValue('');
        setPending(true);
        try {
            await onSend(text);
        }
        finally {
            setPending(false);
            textareaRef.current?.focus();
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    };

    return (
        <Box pos="sticky" bottom={0} mt={60} py="md" bg="var(--mantine-color-body)" style={{ zIndex: 1 }}>
            <Textarea
                ref={textareaRef}
                placeholder={disabled ? disabledPlaceholder : `向${chatAgentName}提问（Enter 发送，Shift+Enter 换行）`}
                value={value}
                onChange={event => setValue(event.currentTarget.value)}
                onKeyDown={handleKeyDown}
                disabled={pending || disabled}
                autosize
                minRows={3}
                maxRows={8}
                styles={{ input: { paddingRight: 48, paddingBottom: 40 } }}
            />
            <ActionIcon
                pos="absolute"
                right={8}
                bottom={24}
                variant="filled"
                size={32}
                onClick={handleSend}
                disabled={pending || disabled || !value.trim()}
            >
                <IconSend size={16} />
            </ActionIcon>
        </Box>
    );
};
