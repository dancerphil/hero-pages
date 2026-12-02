import { type ReactNode } from 'react';
import { Box } from '@mantine/core';

interface Props {
    children: ReactNode;
    paddingBottom?: number;
}

export const PageLayout = ({ children, paddingBottom = 64 }: Props) => (
    <Box mx="auto" px={128} pb={paddingBottom}>
        {children}
    </Box>
);
