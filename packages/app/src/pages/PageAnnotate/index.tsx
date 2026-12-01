import c from '@/styles/simplePage.module.css';
import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import { Annotate } from './Annotate';

export const PageAnnotate = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <Annotate />
        </MantineProvider>
    </div>
);
