import React from 'react';
import { useDroppable } from '@dnd-kit/core';

const KanbanColumn = ({ id, title, tasks, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div 
      ref={setNodeRef}
      className="kanban-column" 
      style={{ backgroundColor: isOver ? 'var(--hover-bg)' : 'var(--secondary-bg)' }}
    >
      <div className="kanban-column-header">
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{title}</h3>
        <span style={{ 
          backgroundColor: 'var(--border-color)', 
          color: 'var(--text-secondary)',
          padding: '0.2rem 0.6rem',
          borderRadius: '50rem',
          fontSize: '0.8rem',
          fontWeight: 600
        }}>
          {tasks.length}
        </span>
      </div>
      
      <div className="kanban-tasks">
        {children}
      </div>
    </div>
  );
};

export default KanbanColumn;
