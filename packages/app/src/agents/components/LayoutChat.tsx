import { type ReactNode, useEffect, useRef } from 'react';
import { AppShell as MantineAppShell, ScrollArea, Splitter } from '@mantine/core';
import { useMediaQuery, type UseSplitterReturnValue } from '@mantine/hooks';
import { useLocation } from 'react-router';
import { NavBranding } from './LayoutChatNavBranding';
import { setSidebarOpen, useSidebarOpen } from './LayoutChatSidebarRegion';
import c from './LayoutChatSidebar.module.css';
import { NavDiscussionsList, NavDiscussionsNew } from './LayoutChatNavDiscussions';
import { NavScenesList } from './LayoutChatNavScenes';
import { NavSceneActions } from './LayoutChatNavSceneActions';
import { SidebarActionsBar } from './LayoutChatSidebarActionsBar';

interface Props {
    icon: ReactNode;
    label: string;
    children: ReactNode;
}

const SidebarContent = ({ icon, label }: Pick<Props, 'icon' | 'label'>) => {
    const { pathname } = useLocation();
    const isScenePage = pathname.startsWith('/agents/scene');
    return (
        <>
            <div>
                <NavBranding icon={icon} label={label} />
                <NavDiscussionsNew />
                {isScenePage && <NavSceneActions />}
            </div>
            <ScrollArea className={c.navigation}>
                {isScenePage ? <NavScenesList /> : <NavDiscussionsList />}
            </ScrollArea>
        </>
    );
};

// 桌面端使用可拖动分栏，移动端保留 AppShell 的全屏侧栏。
export const LayoutChat = ({ icon, label, children }: Props) => {
    const sidebarOpen = useSidebarOpen();
    const desktop = useMediaQuery('(min-width: 48em)', undefined, { getInitialValueInEffect: false });
    const splitterRef = useRef<UseSplitterReturnValue>(null);

    // Mantine Splitter 的折叠只能通过 ref 命令式 API 控制（受控 sizes 不覆盖 collapsed）。
    // 当 sidebarOpen region 变化时，命令第一个 Pane 折叠/展开；用 useEffect 即可，Splitter 内部的过渡会处理动画。
    useEffect(() => {
        if (!desktop) return;
        if (sidebarOpen) splitterRef.current?.expand(0);
        else splitterRef.current?.collapse(0);
    }, [desktop, sidebarOpen]);

    if (desktop) {
        return (
            <Splitter
                splitterRef={splitterRef}
                className={c.splitter}
                onCollapseChange={(index, collapsed) => index === 0 && setSidebarOpen(!collapsed)}
            >
                <Splitter.Pane
                    defaultSize="256px"
                    min="200px"
                    max="40%"
                    collapsible
                    className={`${c.navbar} ${c.desktopNavbar}`}
                >
                    <SidebarContent icon={icon} label={label} />
                </Splitter.Pane>
                <Splitter.Pane defaultSize={100} className={c.mainPane}>
                    <main className={c.main}>
                        <SidebarActionsBar />
                        {children}
                    </main>
                </Splitter.Pane>
            </Splitter>
        );
    }

    return (
        <MantineAppShell
            navbar={{
                width: 256,
                breakpoint: 'sm',
                collapsed: { mobile: !sidebarOpen, desktop: !sidebarOpen },
            }}
            transitionDuration={200}
        >
            <MantineAppShell.Navbar className={c.navbar}>
                <SidebarContent icon={icon} label={label} />
            </MantineAppShell.Navbar>
            <MantineAppShell.Main pos="relative" bg="var(--mantine-color-body)">
                <SidebarActionsBar />
                {children}
            </MantineAppShell.Main>
        </MantineAppShell>
    );
};
