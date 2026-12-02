import { type ComponentType, type ReactNode } from 'react';
import {
    ActionIcon as MActionIcon,
    type ActionIconProps as MActionIconProps,
    Badge as MBadge,
    type BadgeProps as MBadgeProps,
    Button as MButton,
    type ButtonProps as MButtonProps,
    type PolymorphicComponentProps,
} from '@mantine/core';
import { IconHelp, type IconProps } from '@tabler/icons-react';
import { withTooltip } from '@hero-u/mantine';

interface WithTooltipExtraProps {
    tooltip?: ReactNode;
    disabledReason?: ReactNode;
}

// withTooltip 的返回类型会丢失 Mantine 的多态泛型，这里恢复，使 onClick 等 button 属性可用。
export const Button = withTooltip(
    MButton as ComponentType<PolymorphicComponentProps<'button', MButtonProps>>,
) as <C = 'button'>(props: PolymorphicComponentProps<C, MButtonProps> & WithTooltipExtraProps) => ReactNode;

export const ActionIcon = withTooltip<MActionIconProps>(MActionIcon, { size: 32 });

export const Badge = withTooltip(
    MBadge as ComponentType<PolymorphicComponentProps<'div', MBadgeProps>>,
) as <C = 'div'>(props: PolymorphicComponentProps<C, MBadgeProps> & WithTooltipExtraProps) => ReactNode;

export const HelpIcon = withTooltip(IconHelp, {
    size: 16,
    style: { display: 'inline-flex', cursor: 'help', color: 'var(--mantine-color-gray-6)' },
}) as ComponentType<IconProps & WithTooltipExtraProps>;
