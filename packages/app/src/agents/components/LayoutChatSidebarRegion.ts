import { createRegion } from 'region-react';

const sidebarOpenRegion = createRegion(true, {
    withLocalStorageKey: 'sidebar-open',
});

export const useSidebarOpen = sidebarOpenRegion.useValue;

export const setSidebarOpen = (open: boolean) => sidebarOpenRegion.set(open);

export const toggleSidebar = () => sidebarOpenRegion.set(v => !v);
