import { Markdown } from '@hero-u/mantine';
import '@/styles';
import './index.css';
import content from './async-await-cookbook.md?raw';

export const PageAsyncAwaitCookbook = () => <Markdown>{content}</Markdown>;
