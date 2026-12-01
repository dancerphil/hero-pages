import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import { NameGenerator } from './NameGenerator';

export const PageNameGenerator = () => (
    <div className={c.simplePage}>
        <MantineProvider defaultColorScheme="dark">
            <NameGenerator />
        </MantineProvider>
    </div>
);
