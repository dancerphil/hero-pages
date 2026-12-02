import { memoize } from 'lodash-es';
import { v4 } from 'uuid';
import type { DiscussionMessage, DiscussionRecord, DiscussionSummary } from '@/agents/shared/ChatDiscussion';
import type { CreateDiscussionInput } from './types.js';

type DiscussionMeta = Omit<DiscussionRecord, 'messages'>;

interface MessageRow {
    discussionUuid: string;
    seq: number;
    message: DiscussionMessage;
}

const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

const getDb = memoize(() => new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('agents', 2);
    request.addEventListener('upgradeneeded', (event) => {
        if (event.oldVersion < 1) {
            request.result.createObjectStore('discussions', { keyPath: 'uuid' });
        }
        if (event.oldVersion < 2) {
            const messages = request.result.createObjectStore('messages', { keyPath: ['discussionUuid', 'seq'] });
            messages.createIndex('discussionUuid', 'discussionUuid');
        }
    });
    request.addEventListener('success', () => {
        const db = request.result;
        db.addEventListener('versionchange', () => {
            db.close();
            getDb.cache.clear();
        });
        resolve(db);
    });
    request.addEventListener('error', () => reject(request.error));
}));

const request = <T>(req: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
    req.addEventListener('success', () => resolve(req.result));
    req.addEventListener('error', () => reject(req.error));
});

const withTransaction = async <T>(mode: IDBTransactionMode, run: (tx: IDBTransaction) => Promise<T>): Promise<T> => {
    const db = await getDb();
    const tx = db.transaction(['discussions', 'messages'], mode);
    const result = await run(tx);
    await new Promise<void>((resolve, reject) => {
        tx.addEventListener('complete', () => resolve());
        tx.addEventListener('error', () => reject(tx.error));
        tx.addEventListener('abort', () => reject(tx.error));
    });
    return result;
};

const removeDiscussion = async (tx: IDBTransaction, uuid: string) => {
    const messages = tx.objectStore('messages');
    tx.objectStore('discussions').delete(uuid);
    const keys = await request(messages.index('discussionUuid').getAllKeys(uuid));
    keys.forEach(key => messages.delete(key));
};

// 讨论只保留 30 天：以最后更新时间为准，列表读取时顺带清理。
const pruneExpired = () => withTransaction('readwrite', async (tx) => {
    const metas = await request<DiscussionMeta[]>(tx.objectStore('discussions').getAll());
    const expired = metas.filter(meta => Date.now() - new Date(meta.updatedAt).getTime() > RETENTION_MS);
    for (const meta of expired) {
        await removeDiscussion(tx, meta.uuid);
    }
});

// 列表只触碰元数据：消息可能非常大，绝不能在此加载。
export const dbListDiscussions = async (): Promise<DiscussionSummary[]> => {
    await pruneExpired();
    const metas = await withTransaction('readonly', tx => request<DiscussionMeta[]>(tx.objectStore('discussions').getAll()));
    return metas
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(({ uuid, title, createdAt }) => ({ uuid, title, createdAt }));
};

export const dbGetDiscussionMeta = async (uuid: string): Promise<DiscussionMeta> => {
    const meta = await withTransaction('readonly', tx => request<DiscussionMeta | undefined>(tx.objectStore('discussions').get(uuid)));
    if (!meta) throw new Error(`未找到 discussion：${uuid}`);
    return meta;
};

export const dbGetDiscussion = (uuid: string): Promise<DiscussionRecord> => withTransaction('readonly', async (tx) => {
    const meta = await request<DiscussionMeta | undefined>(tx.objectStore('discussions').get(uuid));
    if (!meta) throw new Error(`未找到 discussion：${uuid}`);
    const rows = await request<MessageRow[]>(tx.objectStore('messages').index('discussionUuid').getAll(uuid));
    return { ...meta, messages: rows.map(row => row.message) };
});

// 追加式写入：消息只增不改，seq 沿用已有条数递增。
export const dbAppendMessages = (discussionUuid: string, messages: DiscussionMessage[]): Promise<void> => withTransaction('readwrite', async (tx) => {
    const meta = await request<DiscussionMeta | undefined>(tx.objectStore('discussions').get(discussionUuid));
    if (!meta) throw new Error(`未找到 discussion：${discussionUuid}`);
    const count = await request(tx.objectStore('messages').index('discussionUuid').count(discussionUuid));
    messages.forEach((message, index) => {
        tx.objectStore('messages').add({ discussionUuid, seq: count + index, message } satisfies MessageRow);
    });
    tx.objectStore('discussions').put({ ...meta, updatedAt: new Date().toISOString() });
});

export const dbUpdateTitle = async (uuid: string, title: string): Promise<void> => {
    const meta = await dbGetDiscussionMeta(uuid);
    await withTransaction('readwrite', tx => request(tx.objectStore('discussions').put({
        ...meta,
        title,
        updatedAt: new Date().toISOString(),
    })));
};

export const dbDeleteDiscussion = (uuid: string): Promise<void> => withTransaction('readwrite', tx => removeDiscussion(tx, uuid));

export const dbCreateDiscussion = async (input: CreateDiscussionInput): Promise<DiscussionRecord> => {
    const now = new Date().toISOString();
    const meta: DiscussionMeta = {
        uuid: v4(),
        title: input.title,
        scene: input.scene,
        params: input.params,
        createdAt: now,
        updatedAt: now,
    };
    await withTransaction('readwrite', tx => request(tx.objectStore('discussions').add(meta)));
    return { ...meta, messages: [] };
};
