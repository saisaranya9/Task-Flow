import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const DashboardStats = ({ tasks }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const statusData = [
    { name: 'To Do', value: tasks.filter(t => t.status === 'To Do').length },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'In Progress').length },
    { name: 'Done', value: tasks.filter(t => t.status === 'Done').length }
  ].filter(d => d.value > 0);

  const priorityData = [
    { name: 'High', value: tasks.filter(t => t.priority === 'High').length },
    { name: 'Medium', value: tasks.filter(t => t.priority === 'Medium').length },
    { name: 'Low', value: tasks.filter(t => t.priority === 'Low').length }
  ].filter(d => d.value > 0);

  const STATUS_COLORS = { 'To Do': '#64748b', 'In Progress': '#3b82f6', 'Done': '#10b981' };
  const PRIORITY_COLORS = { 'High': '#ef4444', 'Medium': '#f59e0b', 'Low': '#3b82f6' };

  return (
    <div>
      <div className="stats-grid">
        {/* Total Tasks */}
        <div className="stat-card">
          <div>
            <div className="stat-title">Total Tasks</div>
            <div className="stat-value">{total}</div>
          </div>
          <div className="stat-icon" style={{ color: 'var(--primary)', backgroundColor: 'var(--primary-light)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="9" y1="9" x2="15" y2="9"/>
              <line x1="9" y1="13" x2="15" y2="13"/>
              <line x1="9" y1="17" x2="15" y2="17"/>
            </svg>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="stat-card">
          <div>
            <div className="stat-title">Completed</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{completed}</div>
          </div>
          <div className="stat-icon" style={{ color: 'var(--success)', backgroundColor: 'var(--success-light)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="stat-card">
          <div>
            <div className="stat-title">Pending</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{pending}</div>
          </div>
          <div className="stat-icon" style={{ color: 'var(--warning)', backgroundColor: 'var(--warning-light)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
        </div>

        {/* Completion Progress Panel */}
        <div className="stat-card" style={{ flexGrow: 1.5 }}>
          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="stat-title">Completion Rate</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)' }}>{percent}%</div>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar-fill" style={{ width: `${percent}%`, backgroundColor: percent === 100 ? 'var(--success)' : 'var(--primary)' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      {total > 0 && (
        <div className="stats-grid" style={{ marginTop: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div className="stat-card" style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <div className="stat-title" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>Task Status Distribution</div>
            <div style={{ flexGrow: 1, minHeight: '220px', width: '100%', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: 'var(--radius-md)', border: 'none', boxShadow: 'var(--shadow-md)' }} 
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="stat-card" style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <div className="stat-title" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>Priority Breakdown</div>
            <div style={{ flexGrow: 1, minHeight: '220px', width: '100%', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={priorityData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: 'var(--radius-md)', border: 'none', boxShadow: 'var(--shadow-md)' }} 
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;
