import { SegmentTextarea, type SegmentTextareaProps } from '@hero-u/mantine';

export const TextareaPrompt = (props: SegmentTextareaProps) => (
    <SegmentTextarea
        {...props}
        styles={{ input: { fieldSizing: 'content' } }}
    />
);
