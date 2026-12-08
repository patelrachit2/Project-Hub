/**
 * ProjectVault — Shared Auth Utility
 * All pages include this script to get real user data from localStorage.
 *
 * Keys used:
 *   projecthub_user        — full user object saved at signup
 *   projecthub_currentUser — enriched session object saved at login
 *   vaultProfile           — profile page data (synced from user on login)
 *   vaultSettings          — settings page data (synced from user on login)
 *   vaultProjects          — all projects (unified key)
 */

const AUTH = (function () {

  const USER_KEY    = 'projecthub_user';
  const SESSION_KEY = 'projecthub_currentUser';
  const PROFILE_KEY = 'vaultProfile';
  const SETTINGS_KEY = 'vaultSettings';

  /** Return the current logged-in user object, or null */
  function getUser() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  }

  /** Return initials from a full name string */
  function getInitials(name) {
    if (!name) return '??';
    return name.trim().split(/\s+/).map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }

  /** Apply user name + initials to every standard element on the page */
  function applyUserToPage() {
    const user = getUser();
    if (!user) return;

    const name     = user.name     || user.enrollment || 'Student';
    const initials = user.initials || getInitials(name);
    const role     = user.role     || ((user.dept || 'Student') + (user.year ? ' · ' + user.year : ''));

    // Sidebar profile bar
    _setText('[data-user-name]',    name);
    _setText('[data-user-initials]', initials);
    _setText('[data-user-role]',    role);

    // Any avatar div that shows initials
    document.querySelectorAll('[data-avatar-initials]').forEach(el => { el.textContent = initials; });

    // Topbar avatar
    document.querySelectorAll('.top-avatar').forEach(el => { el.textContent = initials; });
    document.querySelectorAll('.topbar-avatar').forEach(el => { el.textContent = initials; });
  }

  function _setText(selector, value) {
    document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
  }

  /**
   * Called by Login on successful auth.
   * Writes projecthub_currentUser, seeds vaultProfile + vaultSettings.
   */
  function setSession(userRecord) {
    const name     = userRecord.name     || userRecord.enrollment;
    const initials = getInitials(name);
    const session  = {
      ...userRecord,
      name,
      initials,
      loggedInAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    // Seed vaultProfile only if not already customised
    const existingProfile = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    if (!existingProfile || existingProfile._seeded !== userRecord.enrollment) {
      const profile = {
        _seeded:  userRecord.enrollment,
        name:     name,
        handle:   userRecord.enrollment.toLowerCase(),
        bio:      '',
        github:   '',
        linkedin: '',
        email:    userRecord.email || '',
        dept:     userRecord.dept  || '',
        year:     userRecord.year  || '',
        sid:      userRecord.enrollment || '',
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    }

    // Seed vaultSettings only if not already set
    const existingSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (!existingSettings || existingSettings._seeded !== userRecord.enrollment) {
      const settings = {
        _seeded:  userRecord.enrollment,
        fname:    (name.split(' ')[0]) || '',
        lname:    (name.split(' ').slice(1).join(' ')) || '',
        email:    userRecord.email || '',
        sid:      userRecord.enrollment || '',
        dept:     userRecord.dept  || 'Computer Science',
        year:     userRecord.year  || 'Final Year',
        bio:      '',
        github:   '',
        linkedin: '',
        website:  '',
      };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
  }

  /** Log out — clear session, redirect to login */
  function logOut() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'LOGIN.html';
  }

  /**
   * Guard: call at top of every protected page.
   * Redirects to login if no session exists.
   */
  function requireAuth() {
    if (!getUser()) {
      window.location.href = 'LOGIN.html';
    }
  }

  // Auto-apply user data when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyUserToPage);
  } else {
    applyUserToPage();
  }

  return { getUser, getInitials, setSession, applyUserToPage, logOut, requireAuth };

})();
