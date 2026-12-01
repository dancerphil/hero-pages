import { type ReactNode } from 'react';
import { Text } from '@mantine/core';
import { createFactory } from '@hero-u/react-router';
import c from './ListItem.module.css';

const { Link } = createFactory();

interface ListItemProps {
    to: string;
    title: ReactNode;
    description?: ReactNode;
}

export const ListItem = ({ to, title, description }: ListItemProps) => {
    return (
        <Link className={c.listItem} to={to}>
            <span className={c.name}>{title}</span>
            {description && <Text c="dimmed" component="span">{description}</Text>}
        </Link>
    );
};
