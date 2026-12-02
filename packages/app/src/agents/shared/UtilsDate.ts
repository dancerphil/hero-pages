import { format, formatDistanceToNowStrict } from 'date-fns';

export const formatFullDate = (date: Date | string | number): string => {
    if (!date) {
        return '';
    }
    return format(date, 'yyyy-MM-dd');
};

export const formatFullDateTime = (date: Date | string | number): string => {
    if (!date) {
        return '';
    }
    return format(date, 'yyyy-MM-dd HH:mm:ss');
};

export const formatDate = (date: Date | string | number): string => {
    if (!date) {
        return '';
    }
    return format(date, 'MM-dd');
};

export const formatDateTime = (date: Date | string | number): string => {
    if (!date) {
        return '';
    }
    return format(date, 'MM-dd HH:mm');
};

export const formatTime = (date: Date | string | number) => {
    if (!date) {
        return '';
    }
    return format(date, 'HH:mm');
};

export const formatIsoTimestamp = (value: string | number | Date): string => {
    const date = new Date(value as string);
    if (Number.isNaN(date.getTime())) throw new Error(`Invalid timestamp: ${String(value)}`);
    return format(date, 'yyyy-MM-dd\'T\'HH:mm:ssxxx');
};

const shortLocale = {
    formatDistance: (token: string, count: number) => {
        const map = {
            lessThanXSeconds: `${count}s`,
            xSeconds: `${count}s`,
            halfAMinute: '30s',
            lessThanXMinutes: `${count}m`,
            xMinutes: `${count}m`,
            aboutXHours: `${count}h`,
            xHours: `${count}h`,
            xDays: `${count}d`,
            aboutXWeeks: `${count}w`,
            xWeeks: `${count}w`,
            aboutXMonths: `${count}mo`,
            xMonths: `${count}mo`,
            aboutXYears: `${count}y`,
            xYears: `${count}y`,
            overXYears: `${count}y`,
            almostXYears: `${count}y`,
        };
        return map[token as keyof typeof map];
    },
};
export const formatDistanceToNow = (date: Date | string | number) => {
    return formatDistanceToNowStrict(date, { locale: shortLocale });
};

/**
 * 根据格式化的日期时间字符串（MM-dd HH:mm）查找匹配的 timestamp
 * @param formattedDateTime 格式化的日期时间字符串，例如 "04-05 01:00"
 * @param timestamps 时间戳数组
 * @returns 匹配的 timestamp 或 undefined
 */
export const findTimestampByFormatted = (formattedDateTime: string, timestamps: string[]): string | undefined => {
    if (!formattedDateTime || !timestamps?.length) {
        return undefined;
    }
    return timestamps.find(timestamp => formatDateTime(timestamp) === formattedDateTime);
};
