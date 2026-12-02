import { Fragment } from 'react';
import { differenceInCalendarDays } from 'date-fns';
import { Link, useLocation } from 'react-router';
import { IconPlus } from '@tabler/icons-react';
import { Box } from '@mantine/core';
import type { DiscussionSummary } from '@/agents/shared/ChatDiscussion';
import { useDiscussionList } from '@/agents/regions/discussionList';
import { NavItem } from './LayoutChatNavItem';

const groupLabels = ['今日', '昨日', '7天内', '更早'] as const;
type GroupLabel = typeof groupLabels[number];

const groupDiscussionList = (discussionList: DiscussionSummary[]) => {
    const today = new Date();
    const groups = new Map<GroupLabel, DiscussionSummary[]>();
    groupLabels.forEach(label => groups.set(label, []));
    discussionList.forEach((discussion) => {
        const days = differenceInCalendarDays(today, discussion.createdAt);
        let label: GroupLabel = '更早';
        if (days <= 0) label = '今日';
        else if (days === 1) label = '昨日';
        else if (days <= 7) label = '7天内';
        groups.get(label)?.push(discussion);
    });
    return groups;
};

// 固定在顶部、不参与滚动的"开启新讨论"入口
export const NavDiscussionsNew = () => (
    <NavItem icon={<IconPlus size={16} />} label="开启新讨论" component={Link} to="/agents" />
);

// 可滚动的历史讨论列表
export const NavDiscussionsList = () => {
    const discussionList = useDiscussionList();
    const { pathname } = useLocation();
    const groups = groupDiscussionList(discussionList);

    return (
        <>
            {groupLabels.map((label) => {
                const discussions = groups.get(label);
                if (!discussions?.length) return null;
                return (
                    <Fragment key={label}>
                        <Box mt="lg" mb={2} mx="xs" px="sm" c="dimmed" fz="xs" fw={500}>{label}</Box>
                        {discussions.map(({ uuid, title }) => (
                            <NavItem
                                key={uuid}
                                active={pathname === `/agents/discussion/${uuid}`}
                                label={title || '未命名讨论记录'}
                                component={Link}
                                to={`/agents/discussion/${uuid}`}
                            />
                        ))}
                    </Fragment>
                );
            })}
        </>
    );
};
