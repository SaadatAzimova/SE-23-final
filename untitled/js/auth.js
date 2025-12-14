// Проверяем, авторизован ли пользователь (есть ли токен в localStorage)
function isAuthenticated() {
  return !!localStorage.getItem('jwtToken');
}

// Получаем данные текущего пользователя из токена (если они там есть)
function getCurrentUser() {
  const token = localStorage.getItem('jwtToken');
  if (!token) return null;

  try {
    // JWT токен состоит из header.payload.signature
    // Декодируем payload (вторая часть токена)
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.sub, // Обычно здесь email
      // Другие данные, которые вы могли добавить в токен на бэкенде
    };
  } catch (error) {
    console.error('Ошибка при декодировании токена:', error);
    return null;
  }
}

// Перенаправляет неавторизованных пользователей на страницу логина
function requireAuth(redirectTo = 'login.html') {
  if (!isAuthenticated()) {
    window.location.href = redirectTo + '?redirect=' + encodeURIComponent(window.location.pathname);
    return false;
  }
  return true;
}

// Перенаправляет авторизованных пользователей с login/register страниц
function redirectIfAuthenticated(defaultRedirect = 'index.html') {
  if (isAuthenticated()) {
    const urlParams = new URLSearchParams(window.location.search);
    const redirect = urlParams.get('redirect') || defaultRedirect;
    window.location.href = redirect;
  }
}

// Сохраняем токен после успешной авторизации
function saveToken(token) {
  localStorage.setItem('jwtToken', token);
}

// Удаляем токен (при выходе)
function removeToken() {
  localStorage.removeItem('jwtToken');
}

// Экспортируем функции для использования
window.auth = {
  isAuthenticated,
  getCurrentUser,
  requireAuth,
  redirectIfAuthenticated,
  saveToken,
  removeToken
};

function logout() {
  // Если есть токен, можно сначала сделать запрос на сервер для инвалидации
  const token = localStorage.getItem('jwtToken');
  if (token) {
    // В идеале здесь нужно вызвать POST /api/v1/auth/logout
    // но для упрощения сразу удаляем токен
    fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }).catch(error => {
      console.error('Ошибка при выходе:', error);
    });
  }

  // Удаляем токен на клиенте
  removeToken();
}

// Экспортируем функцию logout
window.auth = {
  isAuthenticated,
  getCurrentUser,
  requireAuth,
  redirectIfAuthenticated,
  saveToken,
  removeToken,
  logout  // Добавляем эту строку
};
