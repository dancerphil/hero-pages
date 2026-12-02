// 省份以中文名作为 params['省份'] 的值与环境变量后缀（POSTGRES_URL_HEBEI）的桥接表
export const provinceCodes: Record<string, string> = {
    河北: 'hebei',
    安徽: 'anhui',
};

export const provinceTradingPeriods: Record<string, string> = {
    河北: '9:00 至 12:00',
    安徽: '14:30 至 16:00',
};
