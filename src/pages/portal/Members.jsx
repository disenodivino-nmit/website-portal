import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import { ROLES, DOMAIN_LABELS, MEMBER_STATUS } from '../../config/constants';
import { subscribeMembers, setMemberStatus, changeMemberRole, editMember, manuallyAddMember, deleteMember } from '../../services/memberService';
import { assignTask } from '../../services/taskService';
import { DomainBadge, RoleBadge, StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const DOMAIN_FILTERS = ['all', 'uiux', 'tech', 'graphics', 'social_media', 'pr_marketing', 'operations'];

export default function Members() {
  const { user, memberData, role, isPresident, isDomainHead, isMember } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [selectedMember, setSelectedMember] = useState(null);
  const [actionLoading, setActionLoading] = useState('');
  const [editModal, setEditModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [disableConfirm, setDisableConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [promoteModal, setPromoteModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [taskForm, setTaskForm] = useState({ description: '', dueDate: '' });
  const [promoteForm, setPromoteForm] = useState({ role: ROLES.MEMBER, domain: '' });
  const [addModal, setAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ displayName: '', email: '', usn: '', branch: '', semester: '', domain: '', position: 'Member', role: ROLES.MEMBER });

  const actorDomain = memberData?.domain;

  useEffect(() => {
    const filter = isDomainHead() ? actorDomain : null;
    const unsub = subscribeMembers((m) => {
      setMembers(m);
      setLoading(false);
    }, filter);
    return () => unsub();
  }, [isDomainHead, actorDomain]);

  const filtered = members.filter(m => {
    const matchSearch =
      !search ||
      m.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      m.position?.toLowerCase().includes(search.toLowerCase()) ||
      m.email?.toLowerCase().includes(search.toLowerCase());
    const matchDomain = domainFilter === 'all' || m.domain === domainFilter;
    return matchSearch && matchDomain;
  });

  const openMember = (m) => {
    if (isMember()) return; // Members can see cards but no modals with private data
    setSelectedMember(m);
  };

  const handleDisable = async () => {
    setDisableConfirm(false);
    setActionLoading('disable');
    try {
      await setMemberStatus(user.uid, selectedMember.id, MEMBER_STATUS.DISABLED);
      setSelectedMember(null);
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  const handleEnable = async (memberId) => {
    setActionLoading('enable' + memberId);
    try {
      await setMemberStatus(user.uid, memberId, MEMBER_STATUS.ACTIVE);
      setSelectedMember(null);
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  const handleDelete = async () => {
    setDeleteConfirm(false);
    setActionLoading('delete');
    try {
      await deleteMember(user.uid, selectedMember.id);
      setSelectedMember(null);
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  const handleEdit = async () => {
    setActionLoading('edit');
    try {
      await editMember(user.uid, role, selectedMember.id, editForm);
      setEditModal(false);
      setSelectedMember(null);
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  const handleAssignTask = async () => {
    if (!taskForm.description.trim()) return;
    setActionLoading('assign');
    try {
      await assignTask(user.uid, role, actorDomain, selectedMember.id, selectedMember.domain, taskForm.description, taskForm.dueDate || null);
      setAssignModal(false);
      setTaskForm({ description: '', dueDate: '' });
      setSelectedMember(null);
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  const handlePromote = async () => {
    setActionLoading('promote');
    try {
      await changeMemberRole(user.uid, selectedMember.id, promoteForm.role, promoteForm.domain || null);
      setPromoteModal(false);
      setSelectedMember(null);
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  const isSelf = (memberId) => memberId === user.uid;

  const handleAddMember = async (e) => {
    e?.preventDefault();
    if (!addForm.displayName || !addForm.email || !addForm.usn || !addForm.branch || !addForm.semester || !addForm.domain) {
      alert("Please fill all fields");
      return;
    }
    setActionLoading('add');
    try {
      const result = await manuallyAddMember(user.uid, addForm);
      setAddModal(false);
      setAddForm({ displayName: '', email: '', usn: '', branch: '', semester: '', domain: '', position: 'Member', role: ROLES.MEMBER });
      if (result && result.warning) {
        alert(result.warning);
      } else {
        alert("Member added successfully!");
      }
    } catch (err) { alert(err.message); }
    finally { setActionLoading(''); }
  };

  return (
    <PortalLayout>
      <div className="space-y-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="page-title">Members</h1>
            <p className="page-subtitle">
              {isMember() ? 'Club member directory' : 'Manage club members'}
            </p>
          </div>
          {isPresident() && (
            <Button variant="primary" icon="person_add" onClick={() => setAddModal(true)}>
              Add Member
            </Button>
          )}
        </div>

        {/* Search & Filters */}
        <div className="glass-card p-4 flex flex-col gap-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">search</span>
            <input
              type="search"
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
              aria-label="Search members"
            />
          </div>

          {/* Domain Filter */}
          {!isDomainHead() && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by domain">
              {DOMAIN_FILTERS.map(d => (
                <button
                  key={d}
                  onClick={() => setDomainFilter(d)}
                  className={`badge cursor-pointer transition-all ${
                    domainFilter === d ? 'badge-primary' : 'badge-neutral hover:badge-primary'
                  }`}
                  aria-pressed={domainFilter === d}
                >
                  {d === 'all' ? 'All Domains' : DOMAIN_LABELS[d]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Members Grid */}
        {loading ? (
          <LoadingSpinner centered text="Loading members..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon="group" title="No members found" description={search ? `No results for "${search}"` : 'No members in this domain yet.'} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(m => (
              <div
                key={m.id}
                className="member-card"
                onClick={() => openMember(m)}
                role={!isMember() ? 'button' : undefined}
                tabIndex={!isMember() ? 0 : undefined}
                onKeyDown={(e) => !isMember() && e.key === 'Enter' && openMember(m)}
                aria-label={`View ${m.displayName}'s profile`}
              >
                {/* Avatar + Status */}
                <div className="flex items-center justify-between">
                  <div className="avatar w-10 h-10 text-sm">
                    {m.displayName?.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  {!isMember() && (
                    <StatusBadge status={m.status || 'active'} />
                  )}
                </div>

                {/* Name & Position */}
                <div>
                  <p className="font-bold text-on-surface text-sm" style={{ fontFamily: 'Bricolage Grotesque' }}>
                    {m.displayName}
                  </p>
                  <p className="text-on-surface-variant text-xs mt-0.5">{m.position}</p>
                </div>

                {/* Domain & Semester */}
                <div className="flex items-center justify-between gap-2">
                  <DomainBadge domain={m.domain} />
                  <span className="text-on-surface-variant text-xs">Sem {m.semester}</span>
                </div>

                {/* Extra info for admin */}
                {!isMember() && (
                  <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between">
                    <RoleBadge role={m.role} />
                    <span className="text-on-surface-variant text-xs">{m.branch}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Member Detail/Actions Modal */}
      {selectedMember && !isMember() && (
        <Modal
          isOpen={!!selectedMember}
          onClose={() => setSelectedMember(null)}
          title={selectedMember.displayName}
          size="lg"
          footer={
            <div className="flex flex-wrap gap-2 w-full justify-end">
              <Button variant="ghost" onClick={() => setSelectedMember(null)}>Close</Button>
              {/* Assign Task */}
              {isPresident() && (
                <Button variant="secondary" icon="assignment" onClick={() => setAssignModal(true)}>
                  Assign Task
                </Button>
              )}
              {isDomainHead() && selectedMember.domain === actorDomain && (
                <Button variant="secondary" icon="assignment" onClick={() => setAssignModal(true)}>
                  Assign Task
                </Button>
              )}
              {/* Edit */}
              {(isPresident() || (isDomainHead() && selectedMember.domain === actorDomain)) && (
                <Button
                  variant="secondary"
                  icon="edit"
                  onClick={() => {
                    setEditForm({
                      displayName: selectedMember.displayName,
                      position: selectedMember.position,
                      domain: selectedMember.domain,
                      branch: selectedMember.branch,
                      semester: selectedMember.semester,
                    });
                    setEditModal(true);
                  }}
                >
                  Edit
                </Button>
              )}
              {/* Disable / Enable */}
              {isPresident() && !isSelf(selectedMember.id) && (
                selectedMember.status === MEMBER_STATUS.DISABLED ? (
                  <>
                    <Button variant="danger" onClick={() => setDeleteConfirm(true)}>
                      Delete
                    </Button>
                    <Button variant="secondary" loading={actionLoading === 'enable' + selectedMember.id} onClick={() => handleEnable(selectedMember.id)}>
                      Enable
                    </Button>
                  </>
                ) : (
                  <Button variant="danger" onClick={() => setDisableConfirm(true)}>
                    Disable
                  </Button>
                )
              )}
              {/* Promote / Demote */}
              {isPresident() && !isSelf(selectedMember.id) && (
                <Button
                  variant="primary"
                  icon="manage_accounts"
                  onClick={() => {
                    setPromoteForm({ role: selectedMember.role || ROLES.MEMBER, domain: selectedMember.domain || '' });
                    setPromoteModal(true);
                  }}
                >
                  Change Role
                </Button>
              )}
            </div>
          }
        >
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: 'Position', value: selectedMember.position },
              { label: 'Domain', value: DOMAIN_LABELS[selectedMember.domain] },
              { label: 'Branch', value: selectedMember.branch },
              { label: 'Semester', value: `Semester ${selectedMember.semester}` },
              { label: 'Email', value: selectedMember.email },
              { label: 'USN', value: selectedMember.usn },
              { label: 'Role', value: <RoleBadge role={selectedMember.role} /> },
              { label: 'Status', value: <StatusBadge status={selectedMember.status || 'active'} /> },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1">
                <span className="text-on-surface-variant text-xs uppercase tracking-wider">{label}</span>
                <span className="text-on-surface font-medium">{value}</span>
              </div>
            ))}
          </div>
          {selectedMember.bio && (
            <div className="mt-4 pt-4 border-t border-outline-variant/30">
              <p className="text-on-surface-variant text-xs uppercase tracking-wider mb-1">Bio</p>
              <p className="text-on-surface text-sm">{selectedMember.bio}</p>
            </div>
          )}
        </Modal>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title={`Edit ${selectedMember?.displayName}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditModal(false)}>Cancel</Button>
            <Button variant="primary" loading={actionLoading === 'edit'} onClick={handleEdit}>Save Changes</Button>
          </>
        }
      >
        <div className="space-y-4">
          {isPresident() && (
            <Input id="edit-name" label="Display Name" value={editForm.displayName || ''} onChange={e => setEditForm(f => ({...f, displayName: e.target.value}))} />
          )}
          <Input id="edit-position" label="Position" value={editForm.position || ''} onChange={e => setEditForm(f => ({...f, position: e.target.value}))} />
          <div>
            <label className="field-label" htmlFor="edit-domain">Domain</label>
            <select
              id="edit-domain"
              value={editForm.domain || ''}
              onChange={e => setEditForm(f => ({...f, domain: e.target.value}))}
              className="input-field"
            >
              {Object.entries(DOMAIN_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <Input id="edit-branch" label="Branch" value={editForm.branch || ''} onChange={e => setEditForm(f => ({...f, branch: e.target.value}))} />
          <Input id="edit-semester" label="Semester" type="number" min="1" max="8" value={editForm.semester || ''} onChange={e => setEditForm(f => ({...f, semester: e.target.value}))} />
        </div>
      </Modal>

      {/* Assign Task Modal */}
      <Modal
        isOpen={assignModal}
        onClose={() => setAssignModal(false)}
        title={`Assign Task to ${selectedMember?.displayName}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignModal(false)}>Cancel</Button>
            <Button variant="primary" loading={actionLoading === 'assign'} onClick={handleAssignTask}>Assign Task</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="field-label" htmlFor="task-desc">Task Description</label>
            <textarea
              id="task-desc"
              value={taskForm.description}
              onChange={e => setTaskForm(f => ({...f, description: e.target.value}))}
              placeholder="Describe the task..."
              rows={3}
              className="input-field resize-none"
            />
          </div>
          <Input
            id="task-due"
            label="Due Date (Optional)"
            type="date"
            value={taskForm.dueDate}
            onChange={e => setTaskForm(f => ({...f, dueDate: e.target.value}))}
          />
        </div>
      </Modal>

      <Modal
        isOpen={disableConfirm}
        onClose={() => setDisableConfirm(false)}
        title="Disable Member"
        danger
        footer={
          <>
            <Button variant="secondary" onClick={() => setDisableConfirm(false)}>Cancel</Button>
            <Button variant="danger" loading={actionLoading === 'disable'} onClick={handleDisable}>Disable Account</Button>
          </>
        }
      >
        <p className="text-on-surface-variant text-sm">
          Disabling <strong className="text-on-surface">{selectedMember?.displayName}</strong> will prevent them from accessing the portal.
          Their data, tasks, and history will be preserved. You can restore their access at any time.
        </p>
      </Modal>

      {/* Delete Confirm */}
      <Modal
        isOpen={deleteConfirm}
        onClose={() => setDeleteConfirm(false)}
        title="Delete Member"
        danger
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteConfirm(false)}>Cancel</Button>
            <Button variant="danger" loading={actionLoading === 'delete'} onClick={handleDelete}>Delete Permanently</Button>
          </>
        }
      >
        <p className="text-on-surface-variant text-sm">
          Are you absolutely sure you want to permanently delete <strong className="text-on-surface">{selectedMember?.displayName}</strong>?
          <br /><br />
          This action <strong>cannot be undone</strong> and will remove them completely from the portal.
        </p>
      </Modal>

      {/* Change Role Modal */}
      <Modal
        isOpen={promoteModal}
        onClose={() => setPromoteModal(false)}
        title={`Change Role — ${selectedMember?.displayName}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPromoteModal(false)}>Cancel</Button>
            <Button variant="primary" loading={actionLoading === 'promote'} onClick={handlePromote}>Save Role</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="field-label" htmlFor="promote-role">Role</label>
            <select
              id="promote-role"
              value={promoteForm.role}
              onChange={e => setPromoteForm(f => ({...f, role: e.target.value}))}
              className="input-field"
            >
              <option value={ROLES.MEMBER}>Member</option>
              <option value={ROLES.DOMAIN_HEAD}>Domain Head</option>
              <option value={ROLES.PRESIDENT}>President</option>
            </select>
          </div>
          {promoteForm.role === ROLES.DOMAIN_HEAD && (
            <div>
              <label className="field-label" htmlFor="promote-domain">Domain</label>
              <select
                id="promote-domain"
                value={promoteForm.domain}
                onChange={e => setPromoteForm(f => ({...f, domain: e.target.value}))}
                className="input-field"
              >
                <option value="">Select domain...</option>
                {Object.entries(DOMAIN_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Modal>
      {/* Add Member Modal */}
      <Modal
        isOpen={addModal}
        onClose={() => setAddModal(false)}
        title="Add New Member"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button variant="primary" loading={actionLoading === 'add'} onClick={handleAddMember}>Add Member</Button>
          </>
        }
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <Input id="add-name" label="Full Name" required value={addForm.displayName} onChange={e => setAddForm(f => ({...f, displayName: e.target.value}))} />
          <Input id="add-email" label="Email Address" type="email" required value={addForm.email} onChange={e => setAddForm(f => ({...f, email: e.target.value}))} />
          <Input id="add-usn" label="USN" required value={addForm.usn} onChange={e => setAddForm(f => ({...f, usn: e.target.value.toUpperCase()}))} />
          <div className="grid grid-cols-2 gap-4">
            <Input id="add-branch" label="Branch" required value={addForm.branch} onChange={e => setAddForm(f => ({...f, branch: e.target.value}))} />
            <Input id="add-semester" label="Semester" type="number" min="1" max="8" required value={addForm.semester} onChange={e => setAddForm(f => ({...f, semester: e.target.value}))} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="add-role">System Role</label>
              <select
                id="add-role"
                required
                value={addForm.role}
                onChange={e => setAddForm(f => ({...f, role: e.target.value}))}
                className="input-field"
              >
                <option value={ROLES.MEMBER}>Member</option>
                <option value={ROLES.DOMAIN_HEAD}>Domain Head</option>
                <option value={ROLES.PRESIDENT}>President</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="add-domain">Domain</label>
              <select
                id="add-domain"
                required
                value={addForm.domain}
                onChange={e => setAddForm(f => ({...f, domain: e.target.value}))}
                className="input-field"
              >
                <option value="">Select domain...</option>
                {Object.entries(DOMAIN_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>
          <Input id="add-position" label="Position / Title (e.g., Co-Head, Core Member)" required value={addForm.position} onChange={e => setAddForm(f => ({...f, position: e.target.value}))} />
        </form>
      </Modal>
    </PortalLayout>
  );
}
