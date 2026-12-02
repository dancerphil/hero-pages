import { useParams } from 'react-router';
import '@/styles';
import { Read } from './Read';
import { ReadNovel } from './ReadNovel';

export const PageRead = () => {
    const { uuid } = useParams();
    return uuid ? <ReadNovel uuid={uuid} /> : <Read />;
};
