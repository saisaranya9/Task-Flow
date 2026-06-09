import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import DashboardStats from '../components/DashboardStats';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import KanbanBoard from '../components/KanbanBoard';
import TaskViewModal from '../components/TaskViewModal';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('created_at_desc');

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  
  // View Modal state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [taskToView, setTaskToView] = useState(null);

  // View Mode
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'kanban'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get('/tasks', {
        params: {
          page: currentPage,
          limit: viewMode === 'kanban' ? 50 : 10,
          search: searchQuery,
          status: statusFilter,
          priority: priorityFilter,
          sort_by: sortBy
        }
      });
      setTasks(response.data.tasks);
      setTotalPages(response.data.pages || 1);
      setTotalTasks(response.data.total || 0);
    } catch (err) {
      // If token expired or invalid, log out
      if (err.response?.status === 401) {
        logout();
      } else {
        setError('Failed to fetch tasks. Please check your API connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [currentPage, searchQuery, statusFilter, priorityFilter, sortBy, viewMode]);

  // Reset to page 1 when filters or view changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, priorityFilter, sortBy, viewMode]);

  const handleToggleComplete = async (task) => {
    try {
      const updatedValue = !task.completed;
      const response = await axios.put(`/tasks/${task.id}`, {
        completed: updatedValue
      });
      // Update local state for immediate feedback
      setTasks(tasks.map(t => t.id === task.id ? response.data : t));
    } catch (err) {
      setError('Could not update task completion status.');
    }
  };

  const handleTaskDrop = async (task, newStatus) => {
    try {
      const response = await axios.put(`/tasks/${task.id}`, { status: newStatus });
      setTasks(tasks.map(t => t.id === task.id ? response.data : t));
    } catch (err) {
      setError('Could not update task status.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      setError('Could not delete the task.');
    }
  };

  const handleOpenAddModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleOpenViewModal = (task) => {
    setTaskToView(task);
    setIsViewModalOpen(true);
  };

  const handleModalSubmit = async (formData) => {
    try {
      if (taskToEdit) {
        // Edit Task
        await axios.put(`/tasks/${taskToEdit.id}`, formData);
      } else {
        // Add New Task
        await axios.post('/tasks', formData);
      }
      fetchTasks();
      setIsModalOpen(false);
      setTaskToEdit(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task.');
    }
  };

  // Tasks are already filtered by the backend
  const filteredTasks = tasks;

  const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const dueSoonTasks = tasks.filter(t => !t.completed && t.due_date && new Date(t.due_date) < new Date(Date.now() + 48 * 60 * 60 * 1000));

  return (
    <div className="container">
      {/* Welcome Banner */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1.5rem', backgroundColor: 'var(--primary)', color: 'white', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}>
        <div>
          <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.8rem' }}>Welcome back{user?.username ? `, ${user.username}` : ''}!</h2>
          <p style={{ margin: 0, opacity: 0.9 }}>{todayDate}</p>
        </div>
        {dueSoonTasks.length > 0 && (
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: '0.8rem 1.2rem', borderRadius: 'var(--radius-md)', textAlign: 'right' }}>
            <div style={{ fontWeight: 600, marginBottom: '0.2rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Due Soon (48h)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{dueSoonTasks.length} Task{dueSoonTasks.length !== 1 ? 's' : ''}</div>
          </div>
        )}
      </div>

      {/* Dashboard Stats */}
      {!loading && <DashboardStats tasks={tasks} />}

      {/* Header and Controls */}
      <div className="dashboard-header" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <h1 className="dashboard-title">Your Tasks</h1>
          
          {/* View Toggle */}
          <div style={{ display: 'flex', backgroundColor: 'var(--secondary-bg)', borderRadius: 'var(--radius-sm)', padding: '0.2rem' }}>
            <button 
              onClick={() => setViewMode('list')}
              style={{
                padding: '0.4rem 0.8rem',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: viewMode === 'list' ? 'var(--panel-bg)' : 'transparent',
                boxShadow: viewMode === 'list' ? 'var(--shadow-sm)' : 'none',
                color: viewMode === 'list' ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: viewMode === 'list' ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              List View
            </button>
            <button 
              onClick={() => setViewMode('kanban')}
              style={{
                padding: '0.4rem 0.8rem',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: viewMode === 'kanban' ? 'var(--panel-bg)' : 'transparent',
                boxShadow: viewMode === 'kanban' ? 'var(--shadow-sm)' : 'none',
                color: viewMode === 'kanban' ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: viewMode === 'kanban' ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Kanban Board
            </button>
          </div>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary btn-block-mobile">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Task
        </button>
      </div>

      {/* Filtering Control Bar */}
      <div className="controls-panel">
        {/* Search */}
        <div className="search-box">
          <svg className="search-icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingRight: '2rem' }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '1.25rem',
                padding: '0 4px',
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Clear search"
            >
              &times;
            </button>
          )}
        </div>

        {/* Sort By Dropdown */}
        <div className="filter-group">
          <label className="form-label" style={{ margin: 0 }}>Sort By:</label>
          <select 
            className="select-filter"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="created_at_desc">Newest First</option>
            <option value="due_date_asc">Due Date (Earliest)</option>
            <option value="priority_desc">Priority (High to Low)</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="filter-group">
          <label className="form-label" style={{ margin: 0, marginRight: '0.5rem' }}>Status:</label>
          <select 
            className="select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div className="filter-group">
          <label className="form-label" style={{ margin: 0, marginRight: '0.5rem' }}>Priority:</label>
          <select 
            className="select-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Errors Alert */}
      {error && <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      {/* Task List Section */}
      {loading ? (
        <Loader />
      ) : filteredTasks.length > 0 ? (
        <>
          {viewMode === 'list' ? (
            <div className="tasks-grid">
              {filteredTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onView={handleOpenViewModal}
                />
              ))}
            </div>
          ) : (
            <KanbanBoard 
              tasks={filteredTasks}
              onTaskDrop={handleTaskDrop}
              onToggleComplete={handleToggleComplete}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteTask}
              onView={handleOpenViewModal}
            />
          )}
          
          {totalPages > 1 && (
            <div className="pagination-controls" style={{
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gridColumn: '1 / -1',
              marginTop: '1.5rem',
              gap: '1rem'
            }}>
              <button 
                className="btn btn-secondary" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span style={{ color: 'var(--text-color)' }}>
                Page {currentPage} of {totalPages}
              </span>
              <button 
                className="btn btn-secondary" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-title">No tasks found</div>
          <p>
            {tasks.length === 0 
              ? "You haven't created any tasks yet. Click 'Add Task' to create your first task!"
              : "No tasks match your active filters or search queries."}
          </p>
        </div>
      )}

      {/* Add / Edit Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        taskToEdit={taskToEdit}
      />

      {/* Task View Modal */}
      <TaskViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        task={taskToView}
      />
    </div>
  );
};

export default Dashboard;
