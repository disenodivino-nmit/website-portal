import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import { ROLES, TASK_STATUS, DOMAIN_LABELS } from '../../config/constants';
import {
  subscribeTasks, addPersonalTask, completeTask, uncompleteTask, deleteTask, assignTask
} from '../../services/taskService';
import { subscribeMembers } from '../../services/memberService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

function TaskItem({ task, onToggle, onDelete, showAssignedBy }) {
  const isCompleted = task.status === TASK_STATUS.COMPLETED;
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try {
      if (isCompleted) await uncompleteTask(task.assignedTo, task.id);
      else await onToggle(task.id);
    } finally { setToggling(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await onDelete(task.id); }
    finally { setDeleting(false); }
  };

  return (
    <div className={`task-item group ${isCompleted ? 'opacity-60' : ''}`}>
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        disabled={toggling}
        className={`custom-checkbox flex-shrink-0 ${isCompleted ? 'checked' : ''}`}
        aria-label={isCompleted ? 'Mark incomplete' : 'Mark complete'}
        aria-pressed={isCompleted}
      >
        {isCompleted && (
          <span className="material-symbols-outlined text-on-primary text-[14px]">check</span>
        )}
        {toggling && (
          <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-on-surface text-sm ${isCompleted ? 'line-through text-on-surface-variant' : ''}`}>
          {task.description}
        </p>
        <div className="flex items-center gap-3 mt-1 flex-wrap">
          {task.dueDate && (
            <span className="text-xs text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[12px]">calendar_today</span>
              {task.dueDate}
            </span>
          )}
          {task.type === 'assigned' && (
            <span className="text-xs badge badge-secondary">Assigned</span>
          )}
          {isCompleted && (
            <span className="badge badge-success text-[10px]">Done</span>
          )}
        </div>
      </div>

      {/* Delete */}
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="opacity-0 group-hover:opacity-100 text-outline hover:text-error transition-all duration-200 flex-shrink-0"
        aria-label="Delete task"
      >
        {deleting ? (
          <span className="w-4 h-4 border border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="material-symbols-outlined text-[18px]">delete</span>
        )}
      </button>
    </div>
  );
}

export default function Todos() {
  const { user, memberData, role, isPresidentOrHead } = useAuth();
  const actorDomain = memberData?.domain;

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTaskText, setNewTaskText] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Assign form
  const [assignee, setAssignee] = useState(null);
  const [assignDesc, setAssignDesc] = useState('');
  const [assignDue, setAssignDue] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    const unsub = subscribeTasks(user.uid, (t) => {
      setTasks(t.filter(t => t.status !== TASK_STATUS.DELETED));
      setLoading(false);
    });
    return () => unsub();
  }, [user.uid]);

  useEffect(() => {
    if (!isPresidentOrHead()) return;
    const domain = role === ROLES.DOMAIN_HEAD ? actorDomain : null;
    const unsub = subscribeMembers((m) => setMembers(m.filter(m => m.status === 'active' && m.id !== user.uid)), domain);
    return () => unsub();
  }, [role, actorDomain, user.uid, isPresidentOrHead]);

  const personalTasks = tasks.filter(t => t.type === 'personal');
  const assignedTasks = tasks.filter(t => t.type === 'assigned');

  const handleAddPersonal = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setAddingTask(true);
    try {
      await addPersonalTask(user.uid, newTaskText.trim());
      setNewTaskText('');
    } catch (err) { alert(err.message); }
    finally { setAddingTask(false); }
  };

  const handleComplete = async (taskId) => {
    await completeTask(user.uid, taskId);
  };

  const handleDelete = async (taskId) => {
    await deleteTask(user.uid, taskId);
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignee || !assignDesc.trim()) return;
    setAssigning(true);
    try {
      await assignTask(user.uid, role, actorDomain, assignee.id, assignee.domain, assignDesc.trim(), assignDue || null);
      setAssignee(null);
      setAssignDesc('');
      setAssignDue('');
      setMemberSearch('');
    } catch (err) { alert(err.message); }
    finally { setAssigning(false); }
  };

  const filteredMembers = members.filter(m =>
    !memberSearch ||
    m.displayName?.toLowerCase().includes(memberSearch.toLowerCase()) ||
    DOMAIN_LABELS[m.domain]?.toLowerCase().includes(memberSearch.toLowerCase())
  );

  return (
    <PortalLayout>
      <div className="space-y-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
        <div>
          <h1 className="page-title">To-Do</h1>
          <p className="page-subtitle">Manage your tasks and assignments</p>
        </div>

        <div className={`grid ${isPresidentOrHead() ? 'lg:grid-cols-2' : 'grid-cols-1'} gap-6`}>
          {/* ---- Personal Tasks ---- */}
          <div className="glass-card p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
                Your Tasks
              </h2>
              <span className="badge badge-neutral">
                {personalTasks.filter(t => t.status === TASK_STATUS.PENDING).length} pending
              </span>
            </div>

            {/* Add Task Form */}
            <form onSubmit={handleAddPersonal} className="flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={e => setNewTaskText(e.target.value)}
                placeholder="Add a personal task..."
                className="input-field flex-1"
                aria-label="New task description"
              />
              <Button type="submit" variant="primary" loading={addingTask} disabled={!newTaskText.trim()} icon="add">
                Add
              </Button>
            </form>

            {/* Task List */}
            {loading ? (
              <LoadingSpinner centered />
            ) : personalTasks.length === 0 ? (
              <EmptyState icon="check_circle" title="No tasks" description="Add your first task above." />
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto no-scrollbar">
                {/* Pending first, then completed */}
                {[...personalTasks.filter(t => t.status === TASK_STATUS.PENDING),
                  ...personalTasks.filter(t => t.status === TASK_STATUS.COMPLETED)].map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={handleComplete}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}

            {/* Assigned to me */}
            {assignedTasks.length > 0 && (
              <div className="mt-4 pt-4 border-t border-outline-variant/30">
                <h3 className="font-medium text-on-surface text-sm mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[16px]">assignment</span>
                  Assigned to You
                  <span className="badge badge-secondary text-[10px]">{assignedTasks.filter(t => t.status === TASK_STATUS.PENDING).length}</span>
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar">
                  {[...assignedTasks.filter(t => t.status === TASK_STATUS.PENDING),
                    ...assignedTasks.filter(t => t.status === TASK_STATUS.COMPLETED)].map(task => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={handleComplete}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ---- Assign Task (President/Domain Head only) ---- */}
          {isPresidentOrHead() && (
            <div className="glass-card p-6 flex flex-col gap-4">
              <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
                Assign Task
              </h2>

              <div className="relative">
                <label className="field-label" htmlFor="member-search">Select Member</label>
                <input
                  id="member-search"
                  type="search"
                  placeholder="Search members..."
                  value={memberSearch}
                  onFocus={() => setIsDropdownOpen(true)}
                  onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
                  onChange={e => { setMemberSearch(e.target.value); setAssignee(null); setIsDropdownOpen(true); }}
                  className="input-field mb-2"
                />
                {/* Member dropdown */}
                {isDropdownOpen && (
                  <div
                    className="absolute z-10 w-full rounded-xl overflow-hidden max-h-48 overflow-y-auto border"
                    style={{ background: '#111111', borderColor: 'rgba(255,255,255,0.1)', top: '100%' }}
                  >
                    {filteredMembers.length === 0 ? (
                      <p className="p-3 text-on-surface-variant text-sm text-center bg-surface-container">No members found</p>
                    ) : filteredMembers.map(m => (
                      <button
                        key={m.id}
                        type="button"
                        onMouseDown={(e) => { 
                          e.preventDefault(); // Prevent input from losing focus before click registers
                          setAssignee(m); 
                          setMemberSearch(m.displayName); 
                          setIsDropdownOpen(false); 
                        }}
                        className="w-full flex items-center gap-3 p-3 bg-[#111111] hover:bg-surface-container text-left transition-colors"
                      >
                        <div className="avatar w-7 h-7 text-xs">{m.displayName?.split(' ').map(w => w[0]).join('').substring(0, 2)}</div>
                        <div className="min-w-0">
                          <p className="text-on-surface text-sm font-medium truncate">{m.displayName}</p>
                          <p className="text-on-surface-variant text-xs">{DOMAIN_LABELS[m.domain]}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {assignee && (
                  <div className="flex items-center gap-2 p-2 rounded-lg mt-2 relative z-0" style={{ background: 'rgba(95,243,232,0.08)', border: '1px solid rgba(95,243,232,0.2)' }}>
                    <span className="material-symbols-outlined text-primary text-[16px]">person</span>
                    <span className="text-primary text-sm">{assignee.displayName}</span>
                    <button onClick={() => { setAssignee(null); setMemberSearch(''); setIsDropdownOpen(true); }} className="ml-auto text-outline hover:text-error">
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleAssign} className="flex flex-col gap-4">
                <div>
                  <label className="field-label" htmlFor="assign-desc">Task Description</label>
                  <textarea
                    id="assign-desc"
                    value={assignDesc}
                    onChange={e => setAssignDesc(e.target.value)}
                    placeholder="Describe the task..."
                    rows={4}
                    className="input-field resize-none"
                    required
                  />
                </div>
                <Input
                  id="assign-due"
                  label="Due Date (Optional)"
                  type="date"
                  value={assignDue}
                  onChange={e => setAssignDue(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  loading={assigning}
                  disabled={!assignee || !assignDesc.trim()}
                  icon="send"
                >
                  Assign Task to Member
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
