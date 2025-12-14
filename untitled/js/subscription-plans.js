// subscription-plans.js

// Получаем параметры из URL
function getUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);
  return {
    bouquetId: urlParams.get('bouquet'),
    bouquetName: urlParams.get('name') ? decodeURIComponent(urlParams.get('name')) : 'Букет'
  };
}

// Отображаем информацию о выбранном букете
function displaySelectedBouquet() {
  const params = getUrlParams();

  if (params.bouquetName) {
    document.getElementById('bouquetName').textContent = params.bouquetName;

    // Сохраняем в localStorage для использования при создании подписки
    localStorage.setItem('selectedBouquet', JSON.stringify({
      id: params.bouquetId,
      name: params.bouquetName
    }));
  }
}

// Загружаем планы подписки
async function loadSubscriptionPlans() {
  const container = document.getElementById('plansContainer');
  if (!container) return;

  try {
    const plans = await api.subscriptionPlans.getAll();

    if (plans && plans.length > 0) {
      container.innerHTML = plans.map(plan => `
                <div class="col-md-4">
                    <div class="card plan-card h-100 shadow-sm">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title text-primary">${plan.name}</h5>
                            <p class="card-text text-muted">${plan.description || 'Регулярная доставка свежих цветов'}</p>

                            <div class="mt-auto">
                                <div class="text-center mb-3">
                                    <span class="display-6 text-primary fw-bold">${plan.price || 0}</span>
                                    <span class="text-muted"> сом</span>
                                </div>

                                <div class="text-center text-muted small mb-3">
                                    <i class="bi bi-calendar"></i> ${plan.durationMonths} месяцев
                                </div>

                                <button class="btn btn-primary w-100 choose-plan-btn"
                                        data-plan-id="${plan.id}"
                                        data-plan-name="${plan.name}">
                                    <i class="bi bi-check-circle"></i> Выбрать этот план
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');

      // Добавляем обработчики кнопок
      document.querySelectorAll('.choose-plan-btn').forEach(button => {
        button.addEventListener('click', function() {
          const planId = this.dataset.planId;
          const planName = this.dataset.planName;
          selectPlan(planId, planName);
        });
      });
    } else {
      container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning">
                        <i class="bi bi-exclamation-triangle"></i> Нет доступных планов подписки
                    </div>
                </div>
            `;
    }
  } catch (error) {
    console.error('Ошибка загрузки планов:', error);
    container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle"></i> Ошибка загрузки планов подписки
                </div>
            </div>
        `;
  }
}

// Выбор плана подписки
async function selectPlan(planId, planName) {
  const selectedBouquet = localStorage.getItem('selectedBouquet');

  if (!selectedBouquet) {
    alert('Ошибка: букет не выбран');
    window.location.href = 'index.html';
    return;
  }

  const bouquet = JSON.parse(selectedBouquet);

  console.log('🎯 Создание подписки:', {
    bouquet: bouquet.name,
    planId: planId,
    planName: planName
  });

  // Показываем загрузку
  const button = event?.target || document.querySelector(`[data-plan-id="${planId}"]`);
  const originalHtml = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Проверяем адреса...';

  try {
    // 1. Проверяем есть ли адреса
    const addresses = await api.addresses.getMyAddresses();

    if (!addresses || addresses.length === 0) {
      // Нет адресов - предлагаем добавить
      button.disabled = false;
      button.innerHTML = originalHtml;

      if (confirm('Для оформления подписки нужен адрес доставки. Перейти к добавлению адреса?')) {
        window.location.href = 'profile.html?tab=addresses&returnTo=' +
          encodeURIComponent(`subscription-plans.html?bouquet=${bouquet.id}&name=${encodeURIComponent(bouquet.name)}`);
      }
      return;
    }

    // 2. Создаем подписку
    button.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Оформляем подписку...';

    const subscriptionData = {
      planId: parseInt(planId),
      addressId: addresses[0].id  // Первый адрес или можно дать выбор
    };

    const result = await api.subscriptions.createSubscription(subscriptionData);

    // Успех!
    button.innerHTML = '<i class="bi bi-check-circle"></i> Подписка оформлена!';
    button.classList.remove('btn-primary');
    button.classList.add('btn-success');

    // Показываем сообщение
    const message = document.createElement('div');
    message.className = 'alert alert-success alert-dismissible fade show mt-3';
    message.innerHTML = `
            <i class="bi bi-check-circle"></i>
            <strong>Подписка успешно оформлена!</strong><br>
            Букет: ${bouquet.name}<br>
            План: ${planName}<br>
            <a href="profile.html?tab=subscriptions" class="btn btn-sm btn-outline-success mt-2">
                Посмотреть мои подписки
            </a>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

    document.querySelector('main').insertBefore(message, document.querySelector('main').firstChild);

    // Очищаем localStorage
    localStorage.removeItem('selectedBouquet');

    // Автоматический редирект через 5 секунд
    setTimeout(() => {
      window.location.href = 'profile.html?tab=subscriptions';
    }, 5000);

  } catch (error) {
    console.error('Ошибка создания подписки:', error);
    button.disabled = false;
    button.innerHTML = originalHtml;

    alert('Ошибка: ' + error.message);
  }
}

// Рендерим кнопки в шапке
function renderAuthButtons() {
  const container = document.getElementById('authButtons');
  if (!container) return;

  if (localStorage.getItem('jwtToken')) {
    container.innerHTML = `
            <a href="index.html" class="btn btn-outline-secondary btn-sm me-2">
                <i class="bi bi-house"></i> Каталог
            </a>
            <a href="profile.html" class="btn btn-outline-primary btn-sm">
                <i class="bi bi-person"></i> Профиль
            </a>
        `;
  } else {
    container.innerHTML = `
            <a href="login.html" class="btn btn-primary btn-sm">
                <i class="bi bi-box-arrow-in-right"></i> Войти
            </a>
        `;
  }
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
  // Проверяем авторизацию
  if (!localStorage.getItem('jwtToken')) {
    alert('Для оформления подписки нужно войти в систему');
    window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.href);
    return;
  }

  renderAuthButtons();
  displaySelectedBouquet();
  loadSubscriptionPlans();
});
