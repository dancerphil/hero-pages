import c from '@/styles/simplePage.module.css';
import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import { Capital } from './Capital';

export const PageCapital = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <Capital />
        </MantineProvider>
    </div>
);
