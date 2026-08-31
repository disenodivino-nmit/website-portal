import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import { ROLES, DOMAIN_LABELS, REQUEST_STATUS } from '../../config/constants';
import { subscribeRequests, updateRequestByHead, presidentFinalAccept, presidentFinalReject } from '../../services/requestService';
import { DomainBadge, StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const FILTERS = ['all', 'pending', 'accepted_by_head', 'accepted', 'rejected', 'waiting'];
const FILTER_LABELS = {
  all: 'All',
  pending: 'Pending',
  accepted_by_head: 'Head Accepted',
  accepted: 'Accepted',
  rejected: 'Rejected',
  waiting: 'Waiting',
};

const DOMAIN_FILTERS = ['all', 'uiux', 'tech', 'graphics', 'social_media', 'pr_marketing', 'operations'];

export default function Requests() {
  const { user, memberData, role, isPresident } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionLoading, setActionLoading] = useState('');

  // Confirmation modal for president final accept
  const [confirmModal, setConfirmModal] = useState(false);
  const [pendingAcceptId, setPendingAcceptId] = useState(null);
  const [rejectModal, setRejectModal] = useState(false);
  const [pendingRejectId, setPendingRejectId] = useState(null);

  const actorDomain = memberData?.domain;

  useEffect(() => {
    const unsub = subscribeRequests(role, actorDomain, (r) => {
      setRequests(r);
      setLoading(false);
    });
    return () => unsub();
  }, [role, actorDomain]);

  const filtered = requests.filter(req => {
    const matchSearch =
      !search ||
      req.applicantName?.toLowerCase().includes(search.toLowerCase()) ||
      req.email?.toLowerCase().includes(search.toLowerCase()) ||
      req.usn?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || req.status === statusFilter;
    const matchDomain = !isPresident() || domainFilter === 'all' || req.domain === domainFilter;
    return matchSearch && matchStatus && matchDomain;
  });

  const handleHeadAction = async (requestId, newStatus) => {
    setActionLoading(requestId + newStatus);
    try {
      await updateRequestByHead(user.uid, actorDomain, requestId, newStatus);
      setSelectedRequest(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  };

  const handlePresidentAccept = (requestId) => {
    setPendingAcceptId(requestId);
    setConfirmModal(true);
  };

  const confirmPresidentAccept = async () => {
    if (!pendingAcceptId) return;
    setConfirmModal(false);
    setActionLoading(pendingAcceptId + 'accept');
    try {
      await presidentFinalAccept(user.uid, pendingAcceptId);
      setSelectedRequest(null);
      setPendingAcceptId(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  };

  const handlePresidentReject = (requestId) => {
    setPendingRejectId(requestId);
    setRejectModal(true);
  };

  const confirmPresidentReject = async () => {
    if (!pendingRejectId) return;
    setRejectModal(false);
    setActionLoading(pendingRejectId + 'reject');
    try {
      await presidentFinalReject(user.uid, pendingRejectId);
      setSelectedRequest(null);
      setPendingRejectId(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  };

  const statusCounts = FILTERS.reduce((acc, f) => {
    acc[f] = f === 'all' ? requests.length : requests.filter(r => r.status === f).length;
    return acc;
  }, {});

  return (
    <PortalLayout>
      <div className="space-y-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
        {/* Header */}
        <div>
          <h1 className="page-title">Domains & Requests</h1>
          <p className="page-subtitle">
            {isPresident() ? 'Manage all club applications across all domains' : `Manage ${DOMAIN_LABELS[actorDomain]} applications`}
          </p>
        </div>

        {/* Search & Filters */}
        <div className="glass-card p-4 flex flex-col gap-4">
          {/* Search */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">
              search
            </span>
            <input
              type="search"
              placeholder="Search by name, email, or USN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
              aria-label="Search requests"
            />
          </div>

          {/* Status Filters */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`badge cursor-pointer transition-all ${
                  statusFilter === f ? 'badge-primary' : 'badge-neutral hover:badge-primary'
                }`}
                aria-pressed={statusFilter === f}
              >
                {FILTER_LABELS[f]}
                {statusCounts[f] > 0 && (
                  <span className="ml-1.5 opacity-70">({statusCounts[f]})</span>
                )}
              </button>
            ))}
          </div>

          {/* Domain Filters (President only) */}
          {isPresident() && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by domain">
              {DOMAIN_FILTERS.map(d => (
                <button
                  key={d}
                  onClick={() => setDomainFilter(d)}
                  className={`badge cursor-pointer transition-all ${
                    domainFilter === d ? 'badge-secondary' : 'badge-neutral hover:badge-secondary'
                  }`}
                  aria-pressed={domainFilter === d}
                >
                  {d === 'all' ? 'All Domains' : DOMAIN_LABELS[d]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Request List */}
        {loading ? (
          <LoadingSpinner centered text="Loading requests..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="folder_open"
            title="No applications found"
            description={
              search ? `No results for "${search}"` : `No ${statusFilter === 'all' ? '' : FILTER_LABELS[statusFilter]} applications.`
            }
          />
        ) : (
          <div className="space-y-3">
            {filtered.map(req => (
              <div
                key={req.id}
                className="glass-card p-4 cursor-pointer hover:border-primary/20 transition-all"
                onClick={() => setSelectedRequest(req)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedRequest(req)}
                aria-label={`View application from ${req.applicantName}`}
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="avatar w-9 h-9 text-sm">
                      {req.applicantName?.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-on-surface font-medium text-sm">{req.applicantName}</p>
                      <p className="text-on-surface-variant text-xs">{req.email} · {req.usn}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <DomainBadge domain={req.domain} />
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Request Detail Modal */}
      {selectedRequest && (
        <Modal
          isOpen={!!selectedRequest}
          onClose={() => setSelectedRequest(null)}
          title={`Application — ${selectedRequest.applicantName}`}
          size="lg"
          footer={
            <div className="flex flex-wrap gap-2 w-full justify-end">
              <Button variant="ghost" onClick={() => setSelectedRequest(null)}>Close</Button>

              {/* Domain Head actions */}
              {role === ROLES.DOMAIN_HEAD && selectedRequest.status !== REQUEST_STATUS.ACCEPTED && (
                <>
                  <Button
                    variant="secondary"
                    loading={actionLoading === selectedRequest.id + 'waiting'}
                    onClick={() => handleHeadAction(selectedRequest.id, REQUEST_STATUS.WAITING)}
                  >
                    Waiting List
                  </Button>
                  <Button
                    variant="danger"
                    loading={actionLoading === selectedRequest.id + 'rejected'}
                    onClick={() => handleHeadAction(selectedRequest.id, REQUEST_STATUS.REJECTED)}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    loading={actionLoading === selectedRequest.id + 'accepted_by_head'}
                    onClick={() => handleHeadAction(selectedRequest.id, REQUEST_STATUS.ACCEPTED_BY_HEAD)}
                  >
                    Accept
                  </Button>
                </>
              )}

              {/* President final actions */}
              {isPresident() && selectedRequest.status !== REQUEST_STATUS.ACCEPTED && (
                <>
                  <Button
                    variant="danger"
                    loading={actionLoading === selectedRequest.id + 'reject'}
                    onClick={() => handlePresidentReject(selectedRequest.id)}
                  >
                    Final Reject
                  </Button>
                  <Button
                    variant="primary"
                    loading={actionLoading === selectedRequest.id + 'accept'}
                    onClick={() => handlePresidentAccept(selectedRequest.id)}
                  >
                    Approve & Create Member
                  </Button>
                </>
              )}
            </div>
          }
        >
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: 'Full Name', value: selectedRequest.applicantName },
              { label: 'College Email', value: selectedRequest.email },
              { label: 'Personal Gmail', value: selectedRequest.gmail || 'Not Provided' },
              { label: 'USN', value: selectedRequest.usn },
              { label: 'Branch', value: selectedRequest.branch },
              { label: 'Semester', value: selectedRequest.semester },
              { label: 'Domain Applied', value: DOMAIN_LABELS[selectedRequest.domain] },
              { label: 'Status', value: <StatusBadge status={selectedRequest.status} /> },
              { label: 'Applied', value: selectedRequest.createdAt?.toDate?.()?.toLocaleDateString?.() || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1">
                <span className="text-on-surface-variant text-xs uppercase tracking-wider">{label}</span>
                <span className="text-on-surface font-medium">{value}</span>
              </div>
            ))}
          </div>
          {selectedRequest.notes && (
            <div className="mt-4 pt-4 border-t border-outline-variant/30">
              <p className="text-on-surface-variant text-xs uppercase tracking-wider mb-1">Notes</p>
              <p className="text-on-surface text-sm">{selectedRequest.notes}</p>
            </div>
          )}
        </Modal>
      )}

      {/* President Accept Confirmation */}
      <Modal
        isOpen={confirmModal}
        onClose={() => { setConfirmModal(false); setPendingAcceptId(null); }}
        title="Confirm Member Creation"
        danger
        footer={
          <>
            <Button variant="secondary" onClick={() => { setConfirmModal(false); setPendingAcceptId(null); }}>
              Cancel
            </Button>
            <Button variant="primary" onClick={confirmPresidentAccept}>
              Confirm — Create Member
            </Button>
          </>
        }
      >
        <div
          className="p-4 rounded-xl mb-4"
          style={{ background: 'rgba(95,243,232,0.08)', border: '1px solid rgba(95,243,232,0.2)' }}
        >
          <p className="text-on-surface text-sm font-medium mb-1">⚠️ Are you really sure you want this member to join the club?</p>
          <p className="text-on-surface-variant text-xs">
            This will create a Firebase account for the applicant with their USN as the initial password.
            They will be required to change it on first login.
          </p>
        </div>
        <p className="text-on-surface-variant text-sm">
          Once confirmed, the member account will be created and they will be able to access the portal.
          This action cannot be easily undone.
        </p>
      </Modal>

      {/* President Reject Confirmation */}
      <Modal
        isOpen={rejectModal}
        onClose={() => { setRejectModal(false); setPendingRejectId(null); }}
        title="Final Rejection"
        danger
        footer={
          <>
            <Button variant="secondary" onClick={() => { setRejectModal(false); setPendingRejectId(null); }}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmPresidentReject}>
              Confirm Final Rejection
            </Button>
          </>
        }
      >
        <p className="text-on-surface-variant text-sm">
          This is a final rejection. The applicant will not be able to join the club through this application.
          No Firebase account will be created. This action is final.
        </p>
      </Modal>
    </PortalLayout>
  );
}
