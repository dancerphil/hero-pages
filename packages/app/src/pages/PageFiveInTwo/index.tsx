import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import { FiveInTwo } from './FiveInTwo';

export const PageFiveInTwo = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <FiveInTwo />
        </MantineProvider>
    </div>
);
