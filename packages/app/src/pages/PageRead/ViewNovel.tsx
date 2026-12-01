import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useElementSize, useMergedRef } from '@mantine/hooks';
import { debounce } from 'lodash-es';
import { apiPutNovelParagraph } from '@/api/novel';
import { userRegion } from '@/regions/user';
import type { NovelRow } from '@/shared/novel';
import { BarNovel } from './BarNovel';
import { updateNovelRow } from './db';
import { settingsRegion } from './region';
import { syncNovels } from './sync';
import c from './Read.module.css';
import { findIndex, getOffsets, getPercent } from './utils';

const PADDING = 16;

interface ViewNovelProps {
    novel: NovelRow;
    text: string;
    onBack: () => void;
    onRename: (name: string) => void;
}

export const ViewNovel = ({ novel, text, onBack, onRename }: ViewNovelProps) => {
    const user = userRegion.useValue();
    const listRef = useRef<HTMLDivElement>(null);
    const { ref: sizeRef, width } = useElementSize<HTMLDivElement>();
    const ref = useMergedRef(sizeRef, listRef);
    const indexRef = useRef(novel.paragraph);
    const knownParagraphRef = useRef(novel.knownParagraph ?? 0);
    const listTopRef = useRef(0);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewHeight, setViewHeight] = useState(window.innerHeight);
    const { fontSize, lineHeight: lineHeightRatio, paragraphGap } = settingsRegion.useValue();

    const paragraphs = useMemo(() => text.split(/\r?\n/).map(line => line.trim()).filter(Boolean), [text]);

    const saveProgress = useMemo(
        () => debounce((paragraph: number) => {
            knownParagraphRef.current = Math.max(knownParagraphRef.current, paragraph);
            updateNovelRow(novel.uuid, { paragraph, knownParagraph: knownParagraphRef.current });
            if (user) apiPutNovelParagraph({ uuid: novel.uuid, paragraph });
        }, 1000),
        [novel.uuid, user],
    );

    useEffect(() => () => {
        saveProgress.flush();
    }, [saveProgress]);

    const lineHeight = fontSize * lineHeightRatio;
    const charsPerLine = Math.max(1, Math.floor((width - PADDING * 2) / fontSize));

    const offsets = useMemo(
        () => getOffsets({ paragraphs, charsPerLine, lineHeight, paragraphGap }),
        [paragraphs, charsPerLine, lineHeight, paragraphGap],
    );
    const offsetsRef = useRef(offsets);
    offsetsRef.current = offsets;

    useEffect(() => {
        if (!user) return;
        const checkRemote = async () => {
            const rows = await syncNovels();
            const remote = rows.find(row => row.uuid === novel.uuid);
            if (!remote || remote.paragraph <= knownParagraphRef.current) return;
            knownParagraphRef.current = remote.paragraph;
            const total = paragraphs.length;
            if (window.confirm(`其他设备已读到 ${getPercent(remote.paragraph, total)}%，本地为 ${getPercent(indexRef.current, total)}%，是否跳转？`)) {
                window.scrollTo({ top: listTopRef.current + offsetsRef.current[remote.paragraph] });
            }
            updateNovelRow(novel.uuid, { knownParagraph: knownParagraphRef.current });
        };
        const handleVisible = () => {
            if (document.visibilityState === 'visible') checkRemote();
        };
        checkRemote();
        document.addEventListener('visibilitychange', handleVisible);
        return () => document.removeEventListener('visibilitychange', handleVisible);
    }, [user, novel.uuid, paragraphs]);

    const index = findIndex(offsets, scrollTop);
    const end = Math.min(paragraphs.length, findIndex(offsets, scrollTop + viewHeight * 2) + 1);

    useLayoutEffect(() => {
        const el = listRef.current;
        if (!el || !width) {
            return;
        }
        listTopRef.current = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: listTopRef.current + offsets[indexRef.current] });
        setScrollTop(Math.max(0, window.scrollY - listTopRef.current));
    }, [offsets, width]);

    useEffect(() => {
        const el = listRef.current;
        if (!el) {
            return;
        }
        const observer = new ResizeObserver(() => {
            listTopRef.current = el.getBoundingClientRect().top + window.scrollY;
            setViewHeight(window.innerHeight);
        });
        observer.observe(document.documentElement);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const top = Math.max(0, window.scrollY - listTopRef.current);
            setScrollTop(top);
            const next = findIndex(offsets, top);
            if (next !== indexRef.current) {
                indexRef.current = next;
                saveProgress(next);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [offsets, saveProgress]);

    return (
        <>
            <BarNovel
                name={novel.name}
                percent={getPercent(index, paragraphs.length)}
                onBack={onBack}
                onRename={onRename}
            />
            <div ref={ref} style={{ paddingTop: offsets[index], paddingBottom: offsets[paragraphs.length] - offsets[end], paddingInline: PADDING }}>
                {paragraphs.slice(index, end).map((paragraph, i) => (
                    <p
                        key={index + i}
                        className={c.paragraph}
                        style={{ fontSize, lineHeight: `${lineHeight}px`, paddingBottom: paragraphGap }}
                    >
                        {paragraph}
                    </p>
                ))}
            </div>
        </>
    );
};
