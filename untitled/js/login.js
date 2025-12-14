// Функция для отображения ошибки в форме
function showError(formId, message) {
  const errorElement = document.getElementById(`${formId}Error`);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.remove('d-none');
    // Автоматически скрыть ошибку через 5 секунд
    setTimeout(() => {
      errorElement.classList.add('d-none');
    }, 5000);
  }
}

// Функция для показа/скрытия спиннера загрузки
function setLoading(formId, isLoading) {
  const spinner = document.getElementById(`${formId}Spinner`);
  const submitButton = document.querySelector(`#${formId} button[type="submit"]`);

  if (spinner) {
    spinner.classList.toggle('d-none', !isLoading);
  }
  if (submitButton) {
    submitButton.disabled = isLoading;
  }
}

// Обработка формы входа
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  // Валидация
  if (!email || !password) {
    showError('login', 'Заполните все поля');
    return;
  }

  setLoading('login', true);

  try {
    // Используем API для входа
    const response = await api.auth.login({ email, password });

    if (response.access_token) {
      // Сохраняем токен
      auth.saveToken(response.access_token);

      // Показываем успешное сообщение
      const submitButton = document.querySelector('#loginForm button[type="submit"]');
      submitButton.innerHTML = '<i class="bi bi-check-circle"></i> Успешно!';
      submitButton.classList.remove('btn-primary');
      submitButton.classList.add('btn-success');

      // Редирект через 1 секунду
      setTimeout(() => {
        // Проверяем, есть ли параметр redirect в URL
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get('redirect') || 'index.html';
        window.location.href = redirectUrl;
      }, 1000);
    } else {
      showError('login', 'Неверный ответ от сервера');
    }
  } catch (error) {
    console.error('Ошибка входа:', error);
    showError('login', error.message || 'Неверный email или пароль');
  } finally {
    setLoading('login', false);
  }
});

// Обработка формы регистрации
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Собираем данные формы
  const userData = {
    firstname: document.getElementById('registerFirstname').value,
    lastname: document.getElementById('registerLastname').value,
    email: document.getElementById('registerEmail').value,
    password: document.getElementById('registerPassword').value,
    role: document.getElementById('registerRole').value
  };

  // Валидация
  if (!userData.firstname || !userData.lastname || !userData.email || !userData.password) {
    showError('register', 'Заполните все поля');
    return;
  }

  if (userData.password.length < 6) {
    showError('register', 'Пароль должен быть не менее 6 символов');
    return;
  }

  setLoading('register', true);

  try {
    // Используем API для регистрации
    const response = await api.auth.register(userData);

    if (response.access_token) {
      // Сохраняем токен (автоматически входим после регистрации)
      auth.saveToken(response.access_token);

      // Показываем успешное сообщение
      const submitButton = document.querySelector('#registerForm button[type="submit"]');
      submitButton.innerHTML = '<i class="bi bi-check-circle"></i> Регистрация успешна!';
      submitButton.classList.remove('btn-success');
      submitButton.classList.add('btn-primary');

      // Редирект через 1.5 секунды
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } else {
      showError('register', 'Неверный ответ от сервера');
    }
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    showError('register', error.message || 'Ошибка при регистрации. Проверьте данные.');
  } finally {
    setLoading('register', false);
  }
});

// Проверяем, не авторизован ли уже пользователь
document.addEventListener('DOMContentLoaded', () => {
  // Если пользователь уже авторизован, перенаправляем его
  auth.redirectIfAuthenticated();

// Проверяем, какой таб нужно открыть
  const urlParams = new URLSearchParams(window.location.search);
  const tab = urlParams.get('tab');

  if (tab === 'register') {
    // Активируем таб регистрации
    const registerTab = document.getElementById('register-tab');
    if (registerTab) {
      const tabInstance = new bootstrap.Tab(registerTab);
      tabInstance.show();
    }
  }

  // Очищаем ошибки при переключении табов
  document.querySelectorAll('.nav-link').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.alert-danger').forEach(alert => {
        alert.classList.add('d-none');
      });
    });
  });
});
