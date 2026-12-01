import c from '@/styles/simplePage.module.css';
import '@/styles';
import { Background } from './Background';

export const PageBackground = () => (
    <div className={c.simplePage}>
        <Background />
    </div>
);
