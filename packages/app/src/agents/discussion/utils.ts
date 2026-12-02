import { generateText } from 'ai';
import { fillTemplate } from '@hero-u/ai/es/fillTemplate.js';
import { v4 } from 'uuid';
import type { DiscussionMessage, DiscussionRecord } from '@/agents/shared/ChatDiscussion';
import { defaultModel } from '../ai/models.js';
import { dbUpdateTitle } from './db.js';
import { toSpeechHistory } from './speech.js';
import type { WarmUpMessageParameters } from './types.js';

export const defaultWarmUpPrompt = '现在开始讨论。';

const defaultTitleSummarizePrompt = '阅读上面完整的讨论过程，按格式生成标题：`{主题} - {结论}`，控制在十五字以内。直接生成，不要有多余描述，不要使用 markdown 语法。你给出的标题是：';

export const createWarmUpMessage = ({ scene, params }: WarmUpMessageParameters): DiscussionMessage => ({
    id: v4(),
    role: 'user',
    metadata: { agentName: '主持人', createdAt: new Date().toISOString() },
    parts: [{
        type: 'text',
        text: fillTemplate(scene.warmUpPrompt ?? defaultWarmUpPrompt, params),
    }],
});

// 标题基于修剪后的发言历史（去掉 thinking 和 tool 调用）总结：全量历史既昂贵又容易超出上下文窗口。
export const summarizeTitle = async (
    discussion: DiscussionRecord,
    messages: DiscussionMessage[],
): Promise<void> => {
    const startedAt = Date.now();
    console.log('[title] triggered', {
        discussionUuid: discussion.uuid,
        scene: discussion.scene.name,
        province: discussion.params['省份'],
        model: discussion.params['模型id'],
        messageCount: messages.length,
    });
    try {
        const result = await generateText({
            model: defaultModel,
            messages: [
                ...await toSpeechHistory(messages),
                {
                    role: 'user',
                    content: fillTemplate(
                        discussion.scene.titleSummarizePrompt ?? defaultTitleSummarizePrompt,
                        discussion.params,
                    ),
                },
            ],
        });
        await dbUpdateTitle(discussion.uuid, result.text);
        const durationMs = Date.now() - startedAt;
        console.log('[title] succeeded', {
            discussionUuid: discussion.uuid,
            title: result.text,
            durationMs,
        });
    }
    catch (error) {
        const durationMs = Date.now() - startedAt;
        console.error('[title] failed', {
            discussionUuid: discussion.uuid,
            province: discussion.params['省份'],
            model: discussion.params['模型id'],
            durationMs,
            error,
        });
    }
};
