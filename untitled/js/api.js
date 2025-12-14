// js/api.js - ИСПРАВЛЕННАЯ ВЕРСИЯ

const API_BASE_URL = 'http://localhost:8080/api/v1';
const DEBUG_MODE = true;

// Функции API
async function fetchApi(endpoint, method = 'GET', body = null) {
  const url = `${API_BASE_URL}${endpoint}`;

  if (DEBUG_MODE) console.log(`🌐 ${method} ${url}`);

  const token = localStorage.getItem('jwtToken');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const config = { method, headers, mode: 'cors' };
  if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorJson.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      if (response.status === 401) {
        localStorage.removeItem('jwtToken');
        if (!window.location.pathname.includes('login.html')) {
          window.location.href = 'login.html?session=expired';
        }
      }

      throw new Error(errorMessage);
    }

    if (response.status === 204) return null;
    return await response.json();

  } catch (error) {
    if (DEBUG_MODE) console.error(`❌ API Error:`, error);
    throw error;
  }
}

// Объект API
const api = {
  auth: {
    register: (data) => fetchApi('/auth/register', 'POST', data),
    login: (creds) => fetchApi('/auth/authenticate', 'POST', creds),
    logout: () => {
      localStorage.removeItem('jwtToken');
      // Опционально: вызвать endpoint логаута на сервере
    }
  },
  bouquets: {
    getAll: () => fetchApi('/bouquets', 'GET'),
    getById: (id) => fetchApi(`/bouquets/${id}`, 'GET')
  },
  subscriptionPlans: {
    getAll: () => fetchApi('/subscription-plans', 'GET')
  },
  addresses: {
    getMyAddresses: () => fetchApi('/addresses', 'GET'),
    createAddress: (data) => fetchApi('/addresses', 'POST', data),
    deleteAddress: (id) => fetchApi(`/addresses/${id}`, 'DELETE')
  },
  subscriptions: {
    getMySubscriptions: () => fetchApi('/subscriptions/my', 'GET'),
    createSubscription: (data) => fetchApi('/subscriptions', 'POST', data),
    cancelSubscription: (id) => fetchApi(`/subscriptions/${id}/cancel`, 'POST')
  }
};

// Инициализация
async function initApi() {
  if (DEBUG_MODE) {
    console.log('🚀 API initialized. Base URL:', API_BASE_URL);

    // Проверка доступности сервера
    try {
      const test = await fetch(API_BASE_URL.replace('/api/v1', '') + '/actuator/health');
      console.log('🏥 Server health:', test.ok ? '✅ UP' : '❌ DOWN');
    } catch {
      console.warn('⚠️ Server may be offline');
    }
  }
}

// Экспорт - БЕЗОПАСНАЯ ЗАПИСЬ
if (typeof window !== 'undefined') {
  // Проверяем, не существует ли уже
  if (!window._apiRegistered) {
    window.api = api;
    window.fetchApi = fetchApi;
    window._apiRegistered = true;
    window.addEventListener('DOMContentLoaded', initApi);
  }
}
