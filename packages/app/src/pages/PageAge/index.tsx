import { MantineProvider } from '@/components/MantineProvider';
import '@mantine/dates/styles.css';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import { Age } from './Age';

export const PageAge = () => (
    <div className={c.simplePage}>
        <MantineProvider defaultColorScheme="dark">
            <Age />
        </MantineProvider>
    </div>
);
