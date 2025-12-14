// js/subscription.js - ПОЛНЫЙ ФАЙЛ

let currentStep = 1;
let selectedPlan = null;
let selectedAddress = null;
let selectedBouquetId = null;
let selectedBouquetName = null;

// Инициализация модального окна
function initSubscriptionModal() {
  const modal = document.getElementById('subscriptionModal');
  if (!modal) return;

  // Обработчики кнопок навигации
  document.getElementById('prevStepBtn').addEventListener('click', prevStep);
  document.getElementById('nextStepBtn').addEventListener('click', nextStep);
  document.getElementById('confirmSubscriptionBtn').addEventListener('click', confirmSubscription);
  document.getElementById('addNewAddressBtn').addEventListener('click', addNewAddress);

  // При открытии модалки
  modal.addEventListener('show.bs.modal', function (event) {
    const button = event.relatedTarget;
    selectedBouquetId = button.dataset.bouquetId;
    selectedBouquetName = button.dataset.bouquetName;
    resetSubscriptionFlow();
    loadSubscriptionPlans();
  });
}

// Сброс потока подписки
function resetSubscriptionFlow() {
  currentStep = 1;
  selectedPlan = null;
  selectedAddress = null;

  // Сброс UI
  document.getElementById('step1').classList.remove('d-none');
  document.getElementById('step2').classList.add('d-none');
  document.getElementById('step3').classList.add('d-none');

  document.getElementById('prevStepBtn').disabled = true;
  document.getElementById('nextStepBtn').classList.remove('d-none');
  document.getElementById('nextStepBtn').disabled = false;
  document.getElementById('confirmSubscriptionBtn').classList.add('d-none');

  // Очистка контейнеров
  document.getElementById('plansContainer').innerHTML = `
        <div class="col-12 text-center py-3">
            <div class="spinner-border spinner-border-sm" role="status">
                <span class="visually-hidden">Загрузка...</span>
            </div>
            <span class="ms-2">Загружаем планы...</span>
        </div>
    `;

  document.getElementById('addressesContainer').innerHTML = '';
  document.getElementById('orderSummary').innerHTML = '';
}

// Загрузка планов подписки
async function loadSubscriptionPlans() {
  try {
    const plans = await api.subscriptionPlans.getAll();

    if (plans && plans.length > 0) {
      const container = document.getElementById('plansContainer');
      container.innerHTML = plans.map(plan => `
                <div class="col-md-6">
                    <div class="card plan-card ${selectedPlan?.id === plan.id ? 'border-primary' : ''}"
                         data-plan-id="${plan.id}"
                         style="cursor: pointer; transition: all 0.2s;"
                         onclick="selectPlan(${plan.id})">
                        <div class="card-body">
                            <h6 class="card-title">${plan.name}</h6>
                            <p class="card-text text-muted small">${plan.description || 'Регулярная доставка цветов'}</p>
                            <div class="d-flex justify-content-between align-items-center mt-3">
                                <span class="h5 text-primary">${plan.price || 0} сом</span>
                                <span class="badge bg-info">${plan.durationMonths || 1} мес.</span>
                            </div>
                            ${selectedPlan?.id === plan.id ?
        '<div class="text-end mt-2"><i class="bi bi-check-circle-fill text-primary"></i></div>' : ''}
                        </div>
                    </div>
                </div>
            `).join('');
    } else {
      document.getElementById('plansContainer').innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning">
                        <i class="bi bi-exclamation-triangle"></i> Нет доступных планов подписки
                    </div>
                </div>
            `;
    }
  } catch (error) {
    console.error('Ошибка загрузки планов:', error);
    document.getElementById('plansContainer').innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle"></i> Ошибка загрузки планов
                </div>
            </div>
        `;
  }
}

// Выбор плана подписки
async function selectPlan(planId) {
  try {
    const plans = await api.subscriptionPlans.getAll();
    selectedPlan = plans.find(p => p.id === planId);

    // Обновляем UI
    document.querySelectorAll('.plan-card').forEach(card => {
      card.classList.remove('border-primary');
      card.classList.remove('shadow-sm');
    });

    const selectedCard = document.querySelector(`[data-plan-id="${planId}"]`);
    if (selectedCard) {
      selectedCard.classList.add('border-primary');
      selectedCard.classList.add('shadow-sm');
    }

    // Активируем кнопку "Далее"
    document.getElementById('nextStepBtn').disabled = false;

  } catch (error) {
    console.error('Ошибка выбора плана:', error);
    showAlert('Ошибка выбора плана', 'danger');
  }
}

// Загрузка адресов пользователя
async function loadUserAddresses() {
  try {
    const addresses = await api.addresses.getMyAddresses();
    const container = document.getElementById('addressesContainer');

    if (addresses && addresses.length > 0) {
      container.innerHTML = addresses.map(addr => `
                <div class="col-12">
                    <div class="card address-select-card ${selectedAddress?.id === addr.id ? 'border-primary' : ''}"
                         data-address-id="${addr.id}"
                         style="cursor: pointer;"
                         onclick="selectAddress(${addr.id})">
                        <div class="card-body">
                            <div class="d-flex justify-content-between">
                                <div>
                                    <h6 class="card-title mb-1">
                                        ${addr.street || 'Адрес не указан'}
                                        ${addr.isDefault ? '<span class="badge bg-primary ms-2">Основной</span>' : ''}
                                    </h6>
                                    <p class="card-text text-muted small mb-0">
                                        ${addr.city || ''}, ${addr.postalCode || ''}, ${addr.country || ''}
                                    </p>
                                    <p class="card-text text-muted small">
                                        <i class="bi bi-telephone"></i> ${addr.phoneNumber || 'Телефон не указан'}
                                    </p>
                                </div>
                                ${selectedAddress?.id === addr.id ?
        '<div><i class="bi bi-check-circle-fill text-primary fs-4"></i></div>' : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');

      // Если есть адрес по умолчанию, выбираем его автоматически
      const defaultAddress = addresses.find(addr => addr.isDefault);
      if (defaultAddress && !selectedAddress) {
        selectAddress(defaultAddress.id);
      }
    } else {
      container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning">
                        <i class="bi bi-geo-alt"></i> У вас нет сохраненных адресов
                    </div>
                </div>
            `;
    }
  } catch (error) {
    console.error('Ошибка загрузки адресов:', error);
    document.getElementById('addressesContainer').innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle"></i> Ошибка загрузки адресов
                </div>
            </div>
        `;
  }
}

// Выбор адреса
function selectAddress(addressId) {
  // В реальном приложении нужно загрузить адрес с сервера
  // Здесь имитируем выбор
  selectedAddress = { id: addressId };

  // Обновляем UI
  document.querySelectorAll('.address-select-card').forEach(card => {
    card.classList.remove('border-primary');
  });

  const selectedCard = document.querySelector(`[data-address-id="${addressId}"]`);
  if (selectedCard) {
    selectedCard.classList.add('border-primary');
  }

  // Активируем кнопку "Далее"
  document.getElementById('nextStepBtn').disabled = false;
}

// Добавление нового адреса
function addNewAddress() {
  // Закрываем текущее модальное окно
  const modal = bootstrap.Modal.getInstance(document.getElementById('subscriptionModal'));
  modal.hide();

  // Открываем страницу профиля с вкладкой адресов
  setTimeout(() => {
    window.location.href = 'profile.html?tab=addresses&returnTo=subscription';
  }, 300);
}

// Переход на следующий шаг
function nextStep() {
  if (currentStep === 1) {
    if (!selectedPlan) {
      showAlert('Выберите план подписки', 'warning');
      return;
    }

    // Переходим к шагу 2
    document.getElementById('step1').classList.add('d-none');
    document.getElementById('step2').classList.remove('d-none');
    document.getElementById('prevStepBtn').disabled = false;
    currentStep = 2;

    // Загружаем адреса
    loadUserAddresses();

  } else if (currentStep === 2) {
    if (!selectedAddress) {
      showAlert('Выберите адрес доставки', 'warning');
      return;
    }

    // Переходим к шагу 3
    document.getElementById('step2').classList.add('d-none');
    document.getElementById('step3').classList.remove('d-none');
    document.getElementById('nextStepBtn').classList.add('d-none');
    document.getElementById('confirmSubscriptionBtn').classList.remove('d-none');
    currentStep = 3;

    // Показываем сводку заказа
    showOrderSummary();
  }
}

// Возврат на предыдущий шаг
function prevStep() {
  if (currentStep === 2) {
    document.getElementById('step2').classList.add('d-none');
    document.getElementById('step1').classList.remove('d-none');
    document.getElementById('prevStepBtn').disabled = true;
    currentStep = 1;

  } else if (currentStep === 3) {
    document.getElementById('step3').classList.add('d-none');
    document.getElementById('step2').classList.remove('d-none');
    document.getElementById('nextStepBtn').classList.remove('d-none');
    document.getElementById('confirmSubscriptionBtn').classList.add('d-none');
    currentStep = 2;
  }
}

// Показ сводки заказа
function showOrderSummary() {
  const summary = document.getElementById('orderSummary');

  if (!selectedPlan || !selectedAddress) {
    summary.innerHTML = '<p class="text-danger">Ошибка: не все данные выбраны</p>';
    return;
  }

  summary.innerHTML = `
        <table class="table table-sm">
            <tr>
                <td><strong>Букет:</strong></td>
                <td>${selectedBouquetName || 'Не выбран'}</td>
            </tr>
            <tr>
                <td><strong>План подписки:</strong></td>
                <td>${selectedPlan.name} (${selectedPlan.durationMonths} месяцев)</td>
            </tr>
            <tr>
                <td><strong>Стоимость:</strong></td>
                <td class="text-primary fw-bold">${selectedPlan.price} сом</td>
            </tr>
            <tr>
                <td><strong>Адрес доставки:</strong></td>
                <td>${selectedAddress.street || 'ID: ' + selectedAddress.id}</td>
            </tr>
            <tr>
                <td><strong>Периодичность:</strong></td>
                <td>1 букет в месяц</td>
            </tr>
        </table>
        <div class="alert alert-success mt-2">
            <i class="bi bi-gift"></i> Первая доставка будет осуществлена в течение 3-5 рабочих дней
        </div>
    `;
}

// Подтверждение и оформление подписки
async function confirmSubscription() {
  const confirmBtn = document.getElementById('confirmSubscriptionBtn');
  const originalText = confirmBtn.innerHTML;

  // Показываем загрузку
  confirmBtn.disabled = true;
  confirmBtn.innerHTML = `
        <span class="spinner-border spinner-border-sm" role="status"></span>
        Оформляем подписку...
    `;

  try {
    // Подготавливаем данные для отправки
    const subscriptionData = {
      planId: selectedPlan.id,
      addressId: selectedAddress.id,
      bouquetId: selectedBouquetId
    };

    // Отправляем запрос на создание подписки
    const result = await api.subscriptions.createSubscription(subscriptionData);

    // Успех
    showAlert('Подписка успешно оформлена!', 'success');

    // Закрываем модальное окно через 2 секунды
    setTimeout(() => {
      const modal = bootstrap.Modal.getInstance(document.getElementById('subscriptionModal'));
      modal.hide();

      // Перенаправляем на страницу с подписками
      window.location.href = 'profile.html?tab=subscriptions';
    }, 2000);

  } catch (error) {
    console.error('Ошибка оформления подписки:', error);
    showAlert(`Ошибка: ${error.message}`, 'danger');

    // Восстанавливаем кнопку
    confirmBtn.disabled = false;
    confirmBtn.innerHTML = originalText;
  }
}

// Вспомогательная функция для показа уведомлений
function showAlert(message, type = 'info') {
  // Удаляем старые алерты
  const oldAlert = document.querySelector('.subscription-alert');
  if (oldAlert) oldAlert.remove();

  // Создаем новый алерт
  const alert = document.createElement('div');
  alert.className = `alert alert-${type} alert-dismissible fade show subscription-alert mt-3`;
  alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

  // Вставляем в модальное окно
  const modalBody = document.querySelector('#subscriptionModal .modal-body');
  modalBody.insertBefore(alert, modalBody.firstChild);

  // Автоматически скрываем через 5 секунд
  setTimeout(() => {
    if (alert.parentNode) {
      const bsAlert = new bootstrap.Alert(alert);
      bsAlert.close();
    }
  }, 5000);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', initSubscriptionModal);
