import type { ComponentType, ReactNode } from 'react';
import {
    ActionIcon as MantineActionIcon,
    type ActionIconProps,
    Badge as MantineBadge,
    type BadgeProps,
    Button as MantineButton,
    type ButtonProps,
    type PolymorphicComponentProps,
    type TooltipProps,
} from '@mantine/core';
import { withTooltip } from '@hero-u/mantine';

interface WithTooltipExtraProps {
    tooltip?: ReactNode;
    disabledReason?: ReactNode;
    tooltipProps?: TooltipProps;
}

// withTooltip 的返回类型会丢失 Mantine 的多态泛型，这里恢复，使 component="a" 等用法可用。
export const Button = withTooltip(
    MantineButton as ComponentType<PolymorphicComponentProps<'button', ButtonProps>>,
) as <C = 'button'>(props: PolymorphicComponentProps<C, ButtonProps> & WithTooltipExtraProps) => ReactNode;

export const ActionIcon = withTooltip<PolymorphicComponentProps<'button', ActionIconProps>>(MantineActionIcon, { size: 32 });

export const Badge = withTooltip<PolymorphicComponentProps<'div', BadgeProps>>(MantineBadge);
