import { Markdown } from '@hero-u/mantine';
import '@/styles';
import c from '@/styles/simplePage.module.css';
import './index.css';
import content from './async-await-cookbook.md?raw';

export const PageAsyncAwaitCookbook = () => (
    <div className={c.simplePage}>
        <Markdown>{content}</Markdown>
    </div>
);
