import React, { useState } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { 
  SortableContext, 
  verticalListSortingStrategy 
} from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

const KanbanBoard = ({ tasks, onTaskDrop, onToggleComplete, onEdit, onDelete, onView }) => {
  const [activeTask, setActiveTask] = useState(null);

  const columns = ['To Do', 'In Progress', 'Done'];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    setActiveTask(task);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id;
    const overId = over.id;

    // overId can be a column name or a task id
    let newStatus = null;
    
    if (columns.includes(overId)) {
      newStatus = overId;
    } else {
      const overTask = tasks.find(t => t.id === overId);
      if (overTask) newStatus = overTask.status;
    }

    const activeTask = tasks.find(t => t.id === taskId);
    if (activeTask && newStatus && activeTask.status !== newStatus) {
      onTaskDrop(activeTask, newStatus);
    }
  };

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCorners} 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {columns.map(status => {
          const columnTasks = tasks.filter(t => t.status === status);
          return (
            <KanbanColumn key={status} id={status} title={status} tasks={columnTasks}>
              <SortableContext items={columnTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                {columnTasks.map(task => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onToggleComplete={onToggleComplete}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onView={onView}
                    isKanban={true}
                  />
                ))}
              </SortableContext>
            </KanbanColumn>
          );
        })}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div style={{ opacity: 0.8, transform: 'rotate(2deg)', cursor: 'grabbing' }}>
            <TaskCard 
              task={activeTask} 
              onToggleComplete={() => {}} 
              onEdit={() => {}} 
              onDelete={() => {}}
              onView={() => {}}
              isKanban={true}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
