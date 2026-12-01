import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import { Home } from './Home';

export const PageHome = () => (
    <MantineProvider>
        <Home />
    </MantineProvider>
);
