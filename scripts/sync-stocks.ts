import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const tmp = '.wrangler/tmp/stocks.sql';
const quote = (value: string | null) => (value === null ? 'NULL' : `'${value.replaceAll('\'', '\'\'')}'`);

const response = await fetch('https://api.tushare.pro', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
        api_name: 'stock_basic',
        token: process.env.TUSHARE_TOKEN,
        params: {},
        fields: ['ts_code', 'name', 'cnspell'],
    }),
});
const result = await response.json() as {
    code: number;
    msg: string | null;
    data: { fields: string[]; items: (string | null)[][] } | null;
};
if (result.code !== 0 || !result.data) throw new Error(result.msg ?? '无法从 tushare 获取股票数据');

const statements = result.data.items.map(([tsCode, name, cnspell]) =>
    `INSERT OR REPLACE INTO stock (ts_code, name, cnspell) VALUES (${quote(tsCode)}, ${quote(name)}, ${quote(cnspell)});`);

mkdirSync('.wrangler/tmp', { recursive: true });
writeFileSync(tmp, [`DELETE FROM stock;`, ...statements].join('\n'));
execFileSync('pnpm', ['exec', 'wrangler', 'd1', 'execute', 'hero-pages', '--remote', '--file', tmp], { stdio: 'inherit' });
console.log(`同步股票 ${statements.length} 条`);
