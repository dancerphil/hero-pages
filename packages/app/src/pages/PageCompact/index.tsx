import { Notifications } from '@mantine/notifications';
import { MantineProvider } from '@/components/MantineProvider';
import '@mantine/notifications/styles.css';
import '@/styles';
import c from '@/styles/simplePage.module.css';
// import '@/styles/dark';
import { Compact } from './Compact';

export const PageCompact = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <Notifications />
            <Compact />
        </MantineProvider>
    </div>
);
