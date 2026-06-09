import React from 'react';
import ReactMarkdown from 'react-markdown';

const TaskViewModal = ({ isOpen, onClose, task }) => {
  if (!isOpen || !task) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', width: '90%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{task.title}</h2>
          <button onClick={onClose} className="btn-icon" style={{ marginLeft: '1rem' }} aria-label="Close modal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <span className={`badge badge-${task.priority.toLowerCase()}`}>
            {task.priority} Priority
          </span>
          <span className="badge" style={{ backgroundColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
            Status: {task.status}
          </span>
          {task.tags && task.tags.map(tag => (
            <span key={tag.id} className="badge" style={{ backgroundColor: `${tag.color}20`, color: tag.color, border: `1px solid ${tag.color}50` }}>
              {tag.name}
            </span>
          ))}
        </div>

        <div className="task-desc-full" style={{ 
          backgroundColor: 'var(--secondary-bg)', 
          padding: '1.5rem', 
          borderRadius: 'var(--radius-md)', 
          minHeight: '150px',
          maxHeight: '400px',
          overflowY: 'auto',
          marginBottom: '1.5rem',
          lineHeight: '1.6',
          color: 'var(--text-secondary)'
        }}>
          {task.description ? (
            <ReactMarkdown>{task.description}</ReactMarkdown>
          ) : (
            <p style={{ opacity: 0.7, fontStyle: 'italic', margin: 0 }}>No description provided.</p>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          {task.due_date && (
            <div style={{ 
              color: (!task.completed && new Date(task.due_date).setHours(0,0,0,0) < new Date().setHours(0,0,0,0)) ? 'var(--danger)' : 'inherit',
              fontWeight: (!task.completed && new Date(task.due_date).setHours(0,0,0,0) < new Date().setHours(0,0,0,0)) ? '600' : 'normal'
            }}>
              Due: {new Date(task.due_date).toLocaleDateString()}
            </div>
          )}
          <div style={{ textAlign: 'right' }}>
            {task.created_at && <div>Created: {new Date(task.created_at).toLocaleString()}</div>}
            {task.updated_at && <div>Edited: {new Date(task.updated_at).toLocaleString()}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskViewModal;
