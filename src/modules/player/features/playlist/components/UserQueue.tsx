'use client';

import {
  Button,
  IconButton,
  PopoverMenu,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type PopoverMenuItem,
} from '@/components';
import { cn } from '@/lib/utils';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { faAngleDown, faAngleUp, faGripVertical } from '@fortawesome/free-solid-svg-icons';
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { PLAYER_ACTION_PRESENTATION } from '../../../actionPresentation';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { PlaylistSection } from './PlaylistSection';

// ----------------------------------------------------------------------

type SortableHandleContextValue = Pick<
  ReturnType<typeof useSortable>,
  'attributes' | 'isDragging' | 'listeners'
>;

const SortableHandleContext = createContext<SortableHandleContextValue | null>(null);

export function UserQueue({ itemsPerPage = 10 }: { itemsPerPage?: number }) {
  const { clearQueue, playId, queue, queueNext, removeFromQueue, reorderQueue } = usePlayerMain();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;

    const fromIndex = queue.indexOf(String(active.id));
    const toIndex = queue.indexOf(String(over.id));
    reorderQueue(fromIndex, toIndex);
  };

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd} sensors={sensors}>
      <SortableContext items={queue} strategy={verticalListSortingStrategy}>
        <PlaylistSection
          empty={
            <p>{`Curate your listening experience by using "${PLAYER_ACTION_PRESENTATION.playNext.label}" or "${PLAYER_ACTION_PRESENTATION.addToQueue.label}" from any media item.`}</p>
          }
          headerRight={
            queue.length > 0 && (
              <Button onClick={clearQueue} size="sm" variant="ghost">
                Clear
              </Button>
            )
          }
          itemKey="user-queue"
          items={queue.map((trackId) => ({ trackId }))}
          itemsPerPage={itemsPerPage}
          renderBeforeActions={(_, { absoluteIndex }) => (
            <QueueMoveButton
              index={absoluteIndex}
              onMove={reorderQueue}
              queueLength={queue.length}
            />
          )}
          renderItemContainer={(children, trackId, { absoluteIndex }) => (
            <SortableQueueItem key={`${trackId}-${absoluteIndex}`} trackId={trackId}>
              {children}
            </SortableQueueItem>
          )}
          renderMenuItems={(trackId, { absoluteIndex, isCurrent }): PopoverMenuItem[] => [
            ...(!isCurrent
              ? [
                  {
                    icon: PLAYER_ACTION_PRESENTATION.playNow.icon,
                    id: 'play-now',
                    label: PLAYER_ACTION_PRESENTATION.playNow.label,
                    onSelect: () => playId(trackId),
                    type: 'action' as const,
                  },
                ]
              : []),
            ...(absoluteIndex !== 0 && !isCurrent
              ? [
                  {
                    icon: PLAYER_ACTION_PRESENTATION.playNext.icon,
                    id: 'play-next',
                    label: PLAYER_ACTION_PRESENTATION.playNext.label,
                    onSelect: () => queueNext(trackId),
                    type: 'action' as const,
                  },
                ]
              : []),
            {
              icon: PLAYER_ACTION_PRESENTATION.remove.icon,
              id: 'remove',
              label: PLAYER_ACTION_PRESENTATION.remove.label,
              onSelect: () => removeFromQueue(trackId),
              type: 'action',
            },
          ]}
          title="Queue"
        />
      </SortableContext>
    </DndContext>
  );
}

function SortableQueueItem({ children, trackId }: { children: ReactNode; trackId: string }) {
  const sortable = useSortable({ id: trackId });
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = sortable;
  const style: CSSProperties = {
    opacity: isDragging ? 0.6 : undefined,
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : undefined,
  };

  return (
    <SortableHandleContext.Provider value={{ attributes, isDragging, listeners }}>
      <li className={cn(isDragging && 'relative')} ref={setNodeRef} style={style}>
        {children}
      </li>
    </SortableHandleContext.Provider>
  );
}

function QueueMoveButton({
  index,
  onMove,
  queueLength,
}: {
  index: number;
  onMove: (fromIndex: number, toIndex: number) => void;
  queueLength: number;
}) {
  const sortableHandle = useContext(SortableHandleContext);
  const canMoveUp = index > 0;
  const canMoveDown = index < queueLength - 1;

  if ((!canMoveUp && !canMoveDown) || !sortableHandle) return null;

  const { attributes, listeners } = sortableHandle;
  const menuItems: PopoverMenuItem[] = [
    ...(canMoveUp
      ? [
          {
            icon: faAngleUp,
            id: 'move-up',
            label: 'Move up',
            onSelect: () => onMove(index, index - 1),
            type: 'action' as const,
          },
        ]
      : []),
    ...(canMoveDown
      ? [
          {
            icon: faAngleDown,
            id: 'move-down',
            label: 'Move down',
            onSelect: () => onMove(index, index + 1),
            type: 'action' as const,
          },
        ]
      : []),
  ];

  return (
    <PopoverMenu
      align="start"
      items={menuItems}
      label="Move queue item"
      side="left"
      trigger={
        <Tooltip>
          <TooltipTrigger asChild>
            <IconButton
              className="touch-none cursor-grab active:cursor-grabbing"
              icon={faGripVertical}
              label="Move"
              size="icon-md"
              variant="ghost"
              {...attributes}
              {...listeners}
            />
          </TooltipTrigger>
          <TooltipContent>Reoder</TooltipContent>
        </Tooltip>
      }
    />
  );
}
