import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import { CashFlow } from './CashFlow';

export const PageCashFlow = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <CashFlow />
        </MantineProvider>
    </div>
);
