import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DeleteModal from './DeleteModal';

const TaskCard = ({ task, onToggleComplete, onEdit, onDelete, onView, isKanban }) => {
  const [showDelete, setShowDelete] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    cursor: isKanban ? 'grab' : 'default',
  };
  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'High':
        return 'badge badge-high';
      case 'Medium':
        return 'badge badge-medium';
      case 'Low':
      default:
        return 'badge badge-low';
    }
  };

  return (
    <div 
      ref={isKanban ? setNodeRef : null}
      style={isKanban ? style : {}}
      className={`task-card ${task.completed ? 'completed-task' : ''}`}
      {...(isKanban ? attributes : {})}
      {...(isKanban ? listeners : {})}
    >
      <div className="task-content">
        {/* Header: Checkbox + Title */}
        <div className="task-card-header" onPointerDown={isKanban ? (e) => e.stopPropagation() : undefined}>
          <label className="checkbox-container">
            <input 
              type="checkbox" 
              className="checkbox-hidden"
              checked={task.completed} 
              onChange={(e) => {
                if (isKanban) e.stopPropagation();
                onToggleComplete(task);
              }}
            />
            <div className="checkbox-custom">
              <svg viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </label>
          <h3 className="task-title">{task.title}</h3>
        </div>

        {/* Body: Description */}
        {task.description && (
          <div className="task-desc">
            <ReactMarkdown>{task.description}</ReactMarkdown>
          </div>
        )}

        {/* Footer: Badges, Dates, Actions */}
        <div className="task-card-footer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={getPriorityBadgeClass(task.priority)}>
                {task.priority}
              </span>
              {task.tags && task.tags.map(tag => (
                <span key={tag.id} className="badge" style={{ backgroundColor: `${tag.color}20`, color: tag.color, border: `1px solid ${tag.color}50` }}>
                  {tag.name}
                </span>
              ))}
            </div>
            
            {(task.created_at || task.due_date) && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {task.due_date && (
                  <span style={{ 
                    color: (!task.completed && new Date(task.due_date).setHours(0,0,0,0) < new Date().setHours(0,0,0,0)) ? 'var(--danger)' : 'inherit',
                    fontWeight: (!task.completed && new Date(task.due_date).setHours(0,0,0,0) < new Date().setHours(0,0,0,0)) ? '600' : 'normal',
                    marginRight: '0.5rem'
                  }}>
                    Due: {new Date(task.due_date).toLocaleDateString()}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="task-actions" style={isKanban ? { cursor: 'pointer' } : {}} onPointerDown={isKanban ? (e) => e.stopPropagation() : undefined}>
            <button onClick={(e) => { if (isKanban) e.stopPropagation(); onView && onView(task); }} className="btn-icon" title="View Task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
            <button onClick={(e) => { if (isKanban) e.stopPropagation(); onEdit(task); }} className="btn-icon" title="Edit Task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button onClick={(e) => { if (isKanban) e.stopPropagation(); setShowDelete(true); }} className="btn-icon btn-icon-danger" title="Delete Task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <DeleteModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => { setShowDelete(false); onDelete(task.id); }}
      />
    </div>
  );
};

export default TaskCard;
