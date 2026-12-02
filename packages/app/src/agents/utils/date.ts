import { format } from 'date-fns';

export const currentDateTime = (): string =>
    format(new Date(), 'yyyy-MM-dd HH:mm:ss');
