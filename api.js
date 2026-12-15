/* Shared API and Session Helper for Ardor Coffee */
(function (global) {
  const rawConfiguredBase =
    (global.ARDOR_CONFIG && typeof global.ARDOR_CONFIG.API_BASE_URL === 'string'
      ? global.ARDOR_CONFIG.API_BASE_URL
      : ''
    ).trim();
  const configuredBase = rawConfiguredBase.replace(/\/+$/, '');

  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
  const isLocalDifferentPort =
    window.location.protocol === 'file:' ||
    (isLocalHost && window.location.port !== '' && window.location.port !== '5000');

  const API_BASE = configuredBase || (isLocalDifferentPort ? 'http://localhost:5000' : '');

  if (!configuredBase && window.location.hostname.endsWith('.vercel.app')) {
    console.warn(
      'ArdorAPI: API_BASE_URL is not configured. Set API_BASE_URL in Vercel Environment Variables or frontend/config.js to your Render backend URL.'
    );
  }

  function getToken() {
    return localStorage.getItem('authToken') || '';
  }

  function getStoredUser() {
    try {
      const raw = localStorage.getItem('authUser');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(token, user) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('authUser', JSON.stringify(user));
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', user.username || user.name || '');
  }

  function clearSession() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
  }

  function isLoggedIn() {
    return Boolean(getToken()) && localStorage.getItem('isLoggedIn') === 'true';
  }

  async function apiRequest(path, options = {}) {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      if (response.status === 401 && token && !path.startsWith('/api/auth/login')) {
        clearSession();
      }
      const err = new Error(data.message || `Request failed (${response.status})`);
      err.status = response.status;
      throw err;
    }

    return data;
  }

  function applySavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
    }
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn && !toggleBtn.dataset.bound) {
      toggleBtn.dataset.bound = 'true';
      toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      });
    }
  }

  global.ArdorAPI = {
    API_BASE,
    getToken,
    getStoredUser,
    setSession,
    clearSession,
    isLoggedIn,
    apiRequest,
    applySavedTheme
  };
})(window);
