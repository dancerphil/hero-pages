import c from '@/styles/simplePage.module.css';
import '@/styles';
import { Maze } from './Maze';

export const PageMaze = () => (
    <div className={c.simplePage}>
        <Maze />
    </div>
);
