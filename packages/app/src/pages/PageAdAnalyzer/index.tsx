import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import { AdAnalyzer } from './AdAnalyzer';

export const PageAdAnalyzer = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <AdAnalyzer />
        </MantineProvider>
    </div>
);
