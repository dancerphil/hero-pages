import c from '@/styles/simplePage.module.css';
import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import { Tlp } from './Tlp';

export const PageTlp = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <Tlp />
        </MantineProvider>
    </div>
);
