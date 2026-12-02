import { Fragment, type ReactNode } from 'react';
import {
    DndContext,
    type DragEndEvent,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    rectSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';

interface SortableBadgeProps {
    id: string;
    children: ReactNode;
}

const SortableBadge = ({ id, children }: SortableBadgeProps) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
                transition,
                opacity: isDragging ? 0.5 : 1,
            }}
            {...attributes}
            {...listeners}
        >
            {children}
        </div>
    );
};

interface SortableBadgeListProps<T> {
    items: readonly T[];
    idOf: (item: T) => string;
    disabled?: boolean;
    onReorder: (next: T[], from: number, to: number) => void;
    renderBadge: (item: T, index: number) => ReactNode;
}

interface MoveIndexParams {
    index: number | null;
    from: number;
    to: number;
}

export const moveIndex = ({ index, from, to }: MoveIndexParams): number | null => {
    if (index === null) return null;
    if (index === from) return to;
    if (index > from && index <= to) return index - 1;
    if (index < from && index >= to) return index + 1;
    return index;
};

export function SortableBadgeList<T>({
    items,
    idOf,
    disabled,
    onReorder,
    renderBadge,
}: SortableBadgeListProps<T>) {
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
    const ids = items.map(idOf);

    if (disabled) {
        return (
            <>
                {items.map((item, index) => (
                    <Fragment key={index}>{renderBadge(item, index)}</Fragment>
                ))}
            </>
        );
    }

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;
        const from = ids.indexOf(active.id as string);
        const to = ids.indexOf(over.id as string);
        if (from !== -1 && to !== -1) onReorder(arrayMove([...items], from, to), from, to);
    };

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={ids} strategy={rectSortingStrategy}>
                {items.map((item, index) => (
                    <SortableBadge key={idOf(item)} id={idOf(item)}>
                        {renderBadge(item, index)}
                    </SortableBadge>
                ))}
            </SortableContext>
        </DndContext>
    );
};
