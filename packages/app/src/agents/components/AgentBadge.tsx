import { type CSSProperties, type ReactNode } from 'react';
import type { MantineColorName } from '@hero-u/mantine';
import { Badge } from '@/agents/shared/UiCore';

interface Props {
    name: string;
    color: MantineColorName;
    tooltip?: ReactNode;
    selected?: boolean;
    onClick?: () => void;
    style?: CSSProperties;
}

export const AgentBadge = ({
    name,
    color,
    tooltip,
    selected,
    onClick,
    style,
}: Props) => {
    return (
        <Badge
            color={color}
            variant={selected ? 'filled' : 'light'}
            title={tooltip === undefined ? name : undefined}
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : undefined, ...style }}
            tooltip={tooltip}
        >
            {name}
        </Badge>
    );
};
