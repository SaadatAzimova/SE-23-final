// Главная функция инициализации
async function initProfilePage() {
  // Проверяем авторизацию
  if (!localStorage.getItem('jwtToken')) {
    window.location.href = 'login.html';
    return;
  }

  await loadUserData();
  setupTabs();
  await loadAddresses();
  await loadSubscriptions();
  setupEventHandlers();
  renderAuthButtons();
}

// Загружаем данные пользователя
async function loadUserData() {
  try {
    const token = localStorage.getItem('jwtToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      document.getElementById('userEmail').textContent = payload.sub || 'user@example.com';
      document.getElementById('userName').textContent = 'Пользователь';
    }
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  }
}

// Настраиваем вкладки
function setupTabs() {
  const urlParams = new URLSearchParams(window.location.search);
  const tabName = urlParams.get('tab');

  if (tabName) {
    const tabElement = document.querySelector(`[data-bs-target="#${tabName}"]`);
    if (tabElement) {
      const tab = new bootstrap.Tab(tabElement);
      tab.show();
    }
  }
}

// ЗАГРУЗКА АДРЕСОВ
async function loadAddresses() {
  const container = document.getElementById('addressesList');
  if (!container) return;

  try {
    const addresses = await api.addresses.getMyAddresses();

    if (addresses && addresses.length > 0) {
      container.innerHTML = addresses.map(address => `
        <div class="col-md-6">
          <div class="address-card ${address.isDefault ? 'default' : ''}">
            ${address.isDefault ? '<span class="default-badge">Основной</span>' : ''}
            <h6 class="fw-bold mb-3">Адрес доставки</h6>
            <div class="address-details">
              <p class="mb-1"><i class="bi bi-geo-alt"></i> <strong>${address.street || ''}</strong></p>
              <p class="mb-1">${address.city || ''}, ${address.postalCode || ''}</p>
              <p class="mb-1">${address.country || ''}</p>
              <p class="mb-0"><i class="bi bi-telephone"></i> ${address.phoneNumber || ''}</p>
            </div>
            <div class="address-actions mt-2">
              <button class="btn btn-outline-danger btn-sm" onclick="deleteAddress(${address.id})">
                <i class="bi bi-trash"></i> Удалить
              </button>
            </div>
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = `
        <div class="col-12">
          <div class="alert alert-info">
            <i class="bi bi-info-circle"></i> У вас еще нет адресов
          </div>
        </div>
      `;
    }
  } catch (error) {
    console.error('Ошибка загрузки адресов:', error);
    container.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger">
          <i class="bi bi-exclamation-triangle"></i> Ошибка загрузки адресов
        </div>
      </div>
    `;
  }
}

// Удаление адреса
async function deleteAddress(addressId) {
  if (!confirm('Удалить адрес?')) return;

  try {
    await api.addresses.deleteAddress(addressId);
    await loadAddresses();
    showMessage('Адрес удален', 'success');
  } catch (error) {
    console.error('Ошибка удаления:', error);
    showMessage('Ошибка удаления адреса', 'error');
  }
}

// ЗАГРУЗКА ПОДПИСОК
async function loadSubscriptions() {
  const container = document.getElementById('subscriptionsList');
  if (!container) return;

  try {
    const subscriptions = await api.subscriptions.getMySubscriptions();

    if (subscriptions && subscriptions.length > 0) {
      container.innerHTML = subscriptions.map(sub => `
        <div class="subscription-card">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <span class="badge ${sub.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'}">
                ${sub.status === 'ACTIVE' ? 'Активна' : 'Неактивна'}
              </span>
              <div class="mt-2">
                <strong>${sub.plan?.name || 'Подписка'}</strong><br>
                <small class="text-muted">
                  ${new Date(sub.startDate).toLocaleDateString()} -
                  ${new Date(sub.endDate).toLocaleDateString()}
                </small>
              </div>
            </div>
            <div>
              <strong class="text-primary">${sub.plan?.price || 0} сом</strong>
            </div>
          </div>
          ${sub.status === 'ACTIVE' ? `
            <div class="mt-3">
              <button class="btn btn-sm btn-outline-danger" onclick="cancelSubscription(${sub.id})">
                Отменить подписку
              </button>
            </div>
          ` : ''}
        </div>
      `).join('');
    } else {
      container.innerHTML = `
        <div class="alert alert-info">
          <i class="bi bi-info-circle"></i> У вас еще нет подписок
        </div>
      `;
    }
  } catch (error) {
    console.error('Ошибка загрузки подписок:', error);
    container.innerHTML = `
      <div class="alert alert-danger">
        <i class="bi bi-exclamation-triangle"></i> Ошибка загрузки подписок
      </div>
    `;
  }
}

// Отмена подписки
async function cancelSubscription(subscriptionId) {
  if (!confirm('Отменить подписку?')) return;

  try {
    await api.subscriptions.cancelSubscription(subscriptionId);
    await loadSubscriptions();
    showMessage('Подписка отменена', 'success');
  } catch (error) {
    console.error('Ошибка отмены:', error);
    showMessage('Ошибка отмены подписки', 'error');
  }
}

// ОБРАБОТЧИКИ СОБЫТИЙ
function setupEventHandlers() {
  // Сохранение адреса
  document.getElementById('saveAddressBtn')?.addEventListener('click', async () => {
    const addressData = {
      street: document.getElementById('addressStreet').value,
      city: document.getElementById('addressCity').value,
      postalCode: document.getElementById('addressPostalCode').value,
      country: document.getElementById('addressCountry').value,
      phoneNumber: document.getElementById('addressPhone').value,
      isDefault: document.getElementById('addressDefault').checked
    };

    // Валидация
    if (!addressData.street || !addressData.city) {
      alert('Заполните обязательные поля');
      return;
    }

    const button = document.getElementById('saveAddressBtn');
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';

    try {
      await api.addresses.createAddress(addressData);

      // Закрываем модальное окно
      const modal = bootstrap.Modal.getInstance(document.getElementById('addAddressModal'));
      modal.hide();

      // Очищаем форму
      document.getElementById('addAddressForm').reset();

      // Обновляем список адресов
      await loadAddresses();

      showMessage('Адрес добавлен', 'success');
    } catch (error) {
      console.error('Ошибка добавления адреса:', error);
      alert('Ошибка: ' + error.message);
    } finally {
      button.disabled = false;
      button.innerHTML = 'Сохранить адрес';
    }
  });

  // Новая подписка
  document.getElementById('newSubscriptionBtn')?.addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  // Смена пароля
  document.getElementById('passwordForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
      alert('Пароли не совпадают');
      return;
    }

    const button = document.querySelector('#passwordForm button[type="submit"]');
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';

    try {
      await api.users.changePassword({
        currentPassword,
        newPassword,
        confirmationPassword: confirmPassword
      });

      showMessage('Пароль изменен', 'success');
      document.getElementById('passwordForm').reset();
    } catch (error) {
      console.error('Ошибка смены пароля:', error);
      alert('Ошибка: ' + error.message);
    } finally {
      button.disabled = false;
      button.innerHTML = 'Сменить пароль';
    }
  });
}

// Рендеринг кнопок в шапке
function renderAuthButtons() {
  const container = document.getElementById('authButtons');
  if (!container) return;

  if (localStorage.getItem('jwtToken')) {
    container.innerHTML = `
      <a href="index.html" class="btn btn-outline-secondary btn-sm me-2">
        <i class="bi bi-house"></i> Каталог
      </a>
      <div class="dropdown">
        <button class="btn btn-outline-primary dropdown-toggle btn-sm" type="button" data-bs-toggle="dropdown">
          <i class="bi bi-person"></i> Профиль
        </button>
        <ul class="dropdown-menu">
          <li><a class="dropdown-item" href="profile.html">Мой профиль</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item text-danger" href="#" onclick="localStorage.removeItem('jwtToken'); window.location.href='index.html';">Выйти</a></li>
        </ul>
      </div>
    `;
  }
}

// Вспомогательная функция для сообщений
function showMessage(text, type = 'info') {
  const messageDiv = document.getElementById('passwordMessage') || document.createElement('div');
  messageDiv.className = `alert alert-${type} alert-dismissible fade show mt-3`;
  messageDiv.innerHTML = `
    ${text}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  // Вставляем в начало контейнера
  const container = document.querySelector('.tab-content') || document.body;
  container.insertBefore(messageDiv, container.firstChild);

  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.remove();
    }
  }, 5000);
}

// ИНИЦИАЛИЗАЦИЯ
document.addEventListener('DOMContentLoaded', initProfilePage);

// Экспорт глобальных функций
window.deleteAddress = deleteAddress;
window.cancelSubscription = cancelSubscription;
