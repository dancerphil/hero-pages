import { type ComponentType, type ReactNode } from 'react';
import { DEFAULT_THEME } from '@mantine/core';
import { IconAlertTriangle, IconHelp as TablerIconHelp, type IconProps } from '@tabler/icons-react';
import { withTooltip } from '@hero-u/mantine';
import c from './UiIcons.module.css';

interface TooltipIconProps {
    tooltip?: ReactNode;
    disabledReason?: ReactNode;
}

type TooltipIcon = ComponentType<IconProps & TooltipIconProps>;

export const IconHelp = withTooltip(
    TablerIconHelp as ComponentType<IconProps>,
    { className: c.icon, color: DEFAULT_THEME.colors.gray[6] },
) as TooltipIcon;

export const IconAlert = withTooltip(
    IconAlertTriangle as ComponentType<IconProps>,
    { className: c.icon, color: DEFAULT_THEME.colors.yellow[6] },
) as TooltipIcon;
