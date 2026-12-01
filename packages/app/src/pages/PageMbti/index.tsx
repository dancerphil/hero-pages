import c from '@/styles/simplePage.module.css';
import { MantineProvider } from '@/components/MantineProvider';
import '@/styles';
import { Mbti } from './Mbti';

export const PageMbti = () => (
    <div className={c.simplePage}>
        <MantineProvider>
            <Mbti />
        </MantineProvider>
    </div>
);
