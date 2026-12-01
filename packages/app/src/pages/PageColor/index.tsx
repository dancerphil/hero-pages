import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import { Color } from './Color';

export const PageColor = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <Color />
        </MantineProvider>
    </div>
);
