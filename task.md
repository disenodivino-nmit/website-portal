# Diseño Divino — Task Checklist

## Phase 1: Project Scaffold
- [x] Initialize Vite + React project
- [x] Configure TailwindCSS with Stitch tokens
- [x] Set up folder structure

## Phase 2: Firebase & Config
- [x] Firebase config + init
- [x] Constants (form URLs, domains, core team)
- [x] Firestore security rules
- [x] Firestore indexes

## Phase 3: Auth System
- [x] useAuth hook + AuthContext
- [x] AuthGuard + RoleGuard + FirstLoginGuard
- [x] Login page (email/username + Google)
- [x] ForgotPassword page
- [x] ResetPassword page
- [x] ChangePassword (first login)

## Phase 4: Public Home
- [x] Home page (Hero, About, Domains, Events, Team, Join, Footer)

## Phase 5: Portal Layout
- [x] Sidebar component (role-conditional nav + unread badge)
- [x] PortalLayout wrapper

## Phase 6: Shared UI Components
- [x] Button, Input, Modal, Badge, EmptyState, LoadingSpinner

## Phase 7: Portal Pages
- [x] Dashboard (role-aware: President/Head/Member)
- [x] Domains & Requests
- [x] Members (edit/disable/promote modals)
- [x] To-Do (personal + assigned)
- [x] Events (create/mark done, visibility)
- [x] Notifications (read/unread, filters, delete)
- [x] Profile (edit + password change)

## Phase 8: Services Layer
- [x] authService (email/username/Google/reset/change)
- [x] memberService (CRUD, real-time, role guards)
- [x] requestService (head/president flow, transaction)
- [x] taskService (personal/assigned, completion)
- [x] eventService (create, visibility, notify)
- [x] notificationService (real-time, read/unread)
- [x] activityService (audit log)

## Phase 9: Cloud Functions
- [x] createMemberAccount (with firstLogin + USN password)
- [x] setMemberDisabledStatus (Auth + Firestore)
- [x] setCustomClaims (role change)
- [x] createLeadershipAccount (initial setup)

## Phase 10: Polish & Verify
- [x] Responsive layouts (mobile sidebar drawer)
- [x] Error/empty/loading states everywhere
- [x] Route protection (AuthGuard + RoleGuard + FirstLoginGuard)
- [x] netlify.toml for deployment
- [ ] Build check (npm install running)
- [ ] Firebase config from user (waiting)
