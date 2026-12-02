import { type ElementType, type ReactNode } from 'react';
import { cn } from './LayoutChatCn.js';
import c from './LayoutChatSidebar.module.css';

interface Props {
    component?: ElementType;
    active?: boolean;
    label: ReactNode;
    icon?: ReactNode;
    className?: string;
    [key: string]: unknown;
}

// 侧边栏导航项：默认渲染为可点击的 button，传 component（如 react-router 的 Link）可换成链接；
// 是否高亮由 data-active 属性驱动，样式定义在 Sidebar.module.css。
export const NavItem = ({ component: Component = 'button', active, label, icon, className, ...rest }: Props) => (
    <Component className={cn(c.item, c.interactive, className)} data-active={active} {...rest}>
        {icon}
        <span className={c.label}>{label}</span>
    </Component>
);
