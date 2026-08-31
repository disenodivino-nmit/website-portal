// ============================================================
// Application Constants
// Update these values as they become available.
// ============================================================

// --- Google Form URLs ---
// Replace with actual Google Form links when available
export const JOIN_CLUB_FORM_URL = import.meta.env.VITE_JOIN_CLUB_FORM_URL || "#join-club-form";
export const EVENT_REGISTRATION_FORM_URL = import.meta.env.VITE_EVENT_REGISTRATION_FORM_URL || "#event-registration-form";

// --- Club Domains ---
export const DOMAINS = [
  { id: 'uiux', label: 'UI/UX', color: '#5ff3e8', icon: 'design_services' },
  { id: 'tech', label: 'Tech', color: '#d2bbff', icon: 'code' },
  { id: 'graphics', label: 'Graphics', color: '#ffb156', icon: 'brush' },
  { id: 'social_media', label: 'Social Media', color: '#5ff3e8', icon: 'share' },
  { id: 'pr_marketing', label: 'PR & Marketing', color: '#d2bbff', icon: 'campaign' },
  { id: 'operations', label: 'Operations', color: '#ffb156', icon: 'settings' },
];

export const DOMAIN_LABELS = {
  uiux: 'UI/UX',
  tech: 'Tech',
  graphics: 'Graphics',
  social_media: 'Social Media',
  pr_marketing: 'PR & Marketing',
  operations: 'Operations',
};

// --- Roles ---
export const ROLES = {
  PRESIDENT: 'president',
  DOMAIN_HEAD: 'domain_head',
  MEMBER: 'member',
};

// --- Member Status ---
export const MEMBER_STATUS = {
  ACTIVE: 'active',
  DISABLED: 'disabled',
};

// --- Request Status ---
export const REQUEST_STATUS = {
  PENDING: 'pending',
  ACCEPTED_BY_HEAD: 'accepted_by_head',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WAITING: 'waiting',
};

// --- Task Status ---
export const TASK_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  DELETED: 'deleted',
};

// --- Event Visibility ---
export const EVENT_VISIBILITY = {
  PUBLIC: 'public',
  MEMBERS_ONLY: 'members_only',
};

// --- Core Team (Public Home Only) ---
// This is the FIXED public core team display. NOT the full member database.
export const CORE_TEAM = [
  { name: 'Prof. Madhura G K', position: 'Faculty Advisor', domain: null, isAdvisor: true },
  { name: 'Srivathsa S Murthy', position: 'President', domain: null },
  { name: 'Rohith Vishwanath', position: 'Secretary', domain: null },
  { name: 'Sriram P S', position: 'Treasurer', domain: null },
  { name: 'Yogesh Kumar Singh', position: 'UI/UX Head', domain: 'uiux' },
  { name: 'Devanshu', position: 'UI/UX Co-Head', domain: 'uiux' },
  { name: 'Wilfred D\'souza', position: 'Tech Head', domain: 'tech' },
  { name: 'Abhishek J C', position: 'Tech Co-Head', domain: 'tech' },
  { name: 'Vibhas Reddy', position: 'Graphics Head', domain: 'graphics' },
  { name: 'Udit Jayan', position: 'Graphics Co-Head', domain: 'graphics' },
  { name: 'Aasiya Shariff', position: 'Social Media Head', domain: 'social_media' },
  { name: 'Diya Sharma', position: 'Social Media Co-Head', domain: 'social_media' },
  { name: 'Sahil Yadav', position: 'PR-Marketing & Sponsorship Head', domain: 'pr_marketing' },
  { name: 'Anirudha Acharya P', position: 'PR-Marketing & Sponsorship Co-Head', domain: 'pr_marketing' },
  { name: 'Somesh K', position: 'Operations Head', domain: 'operations' },
  { name: 'Prarthana T Raj', position: 'Operations Co-Head', domain: 'operations' },
];

// --- Leadership Initial Accounts ---
// These accounts must be created in Firebase Authentication manually
// or via the Cloud Functions setup script.
// Passwords are managed by Firebase Auth — never stored in code.
export const LEADERSHIP_USERNAMES = {
  president: 'diseno_divino',
  uiux_head: 'uiux_head',
  tech_head: 'tech_head',
  graphics_head: 'graphics_head',
  social_media_head: 'social_media_head',
  pr_marketing_head: 'pr_marketing_head',
  operations_head: 'operations_head',
};

// --- Domain Head emails (update when available) ---
export const DOMAIN_HEAD_EMAILS = {
  uiux: import.meta.env.VITE_UIUX_HEAD_EMAIL || null,
  tech: import.meta.env.VITE_TECH_HEAD_EMAIL || null,
  graphics: import.meta.env.VITE_GRAPHICS_HEAD_EMAIL || null,
  social_media: import.meta.env.VITE_SOCIAL_MEDIA_HEAD_EMAIL || null,
  pr_marketing: import.meta.env.VITE_PR_MARKETING_HEAD_EMAIL || null,
  operations: import.meta.env.VITE_OPERATIONS_HEAD_EMAIL || null,
};

// --- President account ---
export const PRESIDENT_EMAIL = 'diseno.divino@nmit.ac.in';
export const PRESIDENT_USERNAME = 'diseno_divino';
