import { Suspense, useEffect } from 'react';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { matchRoutes, useLocation, useRoutes } from 'react-router';
import { MantineProvider } from '@/components/MantineProvider';
import { MenuNav } from '@/modules/Menu/MenuNav';
import { loadUser } from '@/regions/user';
import { routes } from './routes';

export function App() {
    const { pathname } = useLocation();
    const element = useRoutes(routes);

    useEffect(() => {
        loadUser();
    }, []);

    useEffect(() => {
        const title = matchRoutes(routes, pathname)?.at(-1)?.route.handle?.title;
        document.title = title ? `${title} - dancerphil` : 'dancerphil';
    }, [pathname]);

    return (
        <MantineProvider>
            <ModalsProvider>
                <Notifications />
                <MenuNav routes={routes} />
                <Suspense fallback={null}>{element}</Suspense>
            </ModalsProvider>
        </MantineProvider>
    );
}
