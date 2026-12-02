import { Hono } from 'hono';
import type { Scene } from '@/agents/shared/ChatScene';
import { requireUser, type AppEnv } from './session';

interface SceneRow {
    uuid: string;
    scene: string;
    owner_id: number;
    owner_username: string;
}

const SCENE_SELECT = `SELECT scene.uuid, scene.scene, user.id AS owner_id, user.username AS owner_username
    FROM scene JOIN user ON user.id = scene.user_id`;

const toScene = (row: SceneRow): Scene => ({
    ...(JSON.parse(row.scene) as Scene),
    uuid: row.uuid,
    owner: { id: row.owner_id, username: row.owner_username },
});

const toStored = ({ owner, ...scene }: Scene) => JSON.stringify(scene);

export const agentSceneRoutes = new Hono<AppEnv>()
    .get('/', requireUser, async (c) => {
        const { results } = await c.env.DB.prepare(`${SCENE_SELECT} ORDER BY scene.updated_at DESC`).all<SceneRow>();
        return c.json(results.map(toScene));
    })
    .post('/', requireUser, async (c) => {
        const scene = await c.req.json<Scene>();
        await c.env.DB.prepare('INSERT INTO scene (uuid, user_id, scene) VALUES (?, ?, ?)')
            .bind(scene.uuid, c.get('user').id, toStored(scene))
            .run();
        const row = await c.env.DB.prepare(`${SCENE_SELECT} WHERE scene.uuid = ?`).bind(scene.uuid).first<SceneRow>();
        return c.json(toScene(row as SceneRow));
    })
    .put('/:uuid', requireUser, async (c) => {
        const uuid = c.req.param('uuid');
        const owner = await c.env.DB.prepare('SELECT user_id FROM scene WHERE uuid = ?').bind(uuid).first<{ user_id: number }>();
        if (!owner) return c.json({ error: '场景不存在' }, 404);
        if (owner.user_id !== c.get('user').id) return c.json({ error: '无权限' }, 403);

        const scene = { ...(await c.req.json<Scene>()), uuid };
        await c.env.DB.prepare(`UPDATE scene SET scene = ?, updated_at = datetime('now') WHERE uuid = ?`)
            .bind(toStored(scene), uuid)
            .run();
        const row = await c.env.DB.prepare(`${SCENE_SELECT} WHERE scene.uuid = ?`).bind(uuid).first<SceneRow>();
        return c.json(toScene(row as SceneRow));
    })
    .delete('/:uuid', requireUser, async (c) => {
        const uuid = c.req.param('uuid');
        const owner = await c.env.DB.prepare('SELECT user_id FROM scene WHERE uuid = ?').bind(uuid).first<{ user_id: number }>();
        if (!owner) return c.json({ error: '场景不存在' }, 404);
        if (owner.user_id !== c.get('user').id) return c.json({ error: '无权限' }, 403);

        await c.env.DB.prepare('DELETE FROM scene WHERE uuid = ?').bind(uuid).run();
        return c.json({ ok: true });
    });
