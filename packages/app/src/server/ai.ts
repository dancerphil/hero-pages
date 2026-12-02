import { Hono, type Context } from 'hono';
import { requireUser, type AppEnv } from './session';

interface ForwardOptions {
    baseUrl: string;
    prefix: string;
    apiKey: (env: Env) => string;
}

const forward = ({ baseUrl, prefix, apiKey }: ForwardOptions) => (c: Context<AppEnv>) => {
    const path = c.req.path.replace(prefix, '');
    return fetch(`${baseUrl}${path}`, {
        method: c.req.method,
        headers: {
            'Authorization': `Bearer ${apiKey(c.env)}`,
            'Content-Type': 'application/json',
        },
        body: c.req.raw.body,
    });
};

export const aiRoutes = new Hono<AppEnv>()
    .all('/deepseek/*', requireUser, forward({
        baseUrl: 'https://api.deepseek.com',
        prefix: '/api/ai/deepseek',
        apiKey: env => env.DEEPSEEK_API_KEY,
    }))
    .all('/openrouter/*', requireUser, forward({
        baseUrl: 'https://openrouter.ai/api',
        prefix: '/api/ai/openrouter',
        apiKey: env => env.OPENROUTER_API_KEY,
    }));
