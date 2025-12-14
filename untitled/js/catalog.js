// js/catalog.js - УПРОЩЕННАЯ ВЕРСИЯ

// Функция для преобразования названия букета в имя файла
function getBouquetImage(bouquet) {
  if (!bouquet || !bouquet.name) {
    return 'assets/bouquets/default.jpg';
  }

  const fileName = bouquet.name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-zа-яё0-9-]/g, '')
    .replace(/ь$/g, '')
    .replace(/--+/g, '-');

  return `assets/bouquets/${fileName}.jpg`;
}

// Функция для отображения кнопок в шапке
function renderAuthButtons() {
  const authButtonsContainer = document.getElementById('authButtons');
  if (!authButtonsContainer) return;

  const token = localStorage.getItem('jwtToken');

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userEmail = payload.sub || 'Пользователь';
      const shortEmail = userEmail.split('@')[0];

      authButtonsContainer.innerHTML = `
                <div class="d-flex gap-2">
                    <div class="dropdown">
                        <button class="btn btn-outline-primary dropdown-toggle" type="button"
                                data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="bi bi-person-circle"></i> ${shortEmail}
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li><a class="dropdown-item" href="profile.html">
                                <i class="bi bi-person"></i> Мой профиль
                            </a></li>
                            <li><a class="dropdown-item" href="profile.html?tab=subscriptions">
                                <i class="bi bi-flower1"></i> Мои подписки
                            </a></li>
                            <li><a class="dropdown-item" href="profile.html?tab=addresses">
                                <i class="bi bi-geo-alt"></i> Мои адреса
                            </a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li>
                                <a class="dropdown-item text-danger" href="#" id="logoutBtn">
                                    <i class="bi bi-box-arrow-right"></i> Выйти
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            `;
    } catch (error) {
      console.error('Ошибка декодирования токена:', error);
      localStorage.removeItem('jwtToken');
      renderAuthButtons();
    }
  } else {
    authButtonsContainer.innerHTML = `
            <div class="d-flex gap-2">
                <a href="login.html" class="btn btn-primary btn-sm">
                    <i class="bi bi-box-arrow-in-right"></i> Войти
                </a>
                <a href="login.html?tab=register" class="btn btn-outline-primary btn-sm">
                    <i class="bi bi-person-plus"></i> Регистрация
                </a>
            </div>
        `;
  }
}
function renderBouquetCard(bouquet) {
  const formattedPrice = `${bouquet.price || 0} сом`;
  const imagePath = getBouquetImagePath(bouquet);

  let sizeBadge = '';
  if (!bouquet.price || bouquet.price < 2000) {
    sizeBadge = '<span class="badge bg-secondary">Маленький</span>';
  } else if (bouquet.price < 2500) {
    sizeBadge = '<span class="badge bg-info">Средний</span>';
  } else {
    sizeBadge = '<span class="badge bg-warning">Большой</span>';
  }

  const token = localStorage.getItem('jwtToken');

  return `
        <div class="col-md-4 col-lg-3">
            <div class="card bouquet-card h-100">
                <!-- ИЗОБРАЖЕНИЕ из imageUrl бэкенда -->
                <img src="${imagePath}"
                     class="card-img-top"
                     alt="${bouquet.name || 'Букет'}"
                     style="height: 200px; object-fit: cover;"
                     onerror="this.onerror=null; this.src='assets/bouquets/default.jpg'">

                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${bouquet.name || 'Букет'}</h5>
                    <p class="card-text text-muted small">
                        ${bouquet.description || 'Красивый свежий букет'}
                    </p>

                    <div class="mt-auto">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            ${sizeBadge}
                            <span class="text-primary fw-bold">${formattedPrice}</span>
                        </div>

                        ${token ?
    `<a href="subscription-plans.html?bouquet=${bouquet.id}&name=${encodeURIComponent(bouquet.name || 'Букет')}"
                               class="btn btn-outline-primary w-100">
                                <i class="bi bi-calendar-plus"></i> Оформить подписку
                            </a>` :
    `<a href="login.html" class="btn btn-outline-primary w-100">
                                <i class="bi bi-box-arrow-in-right"></i> Войти для заказа
                            </a>`
  }
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Загрузка букетов
async function loadBouquets() {
  const container = document.getElementById('bouquetsContainer');
  if (!container) return;

  container.innerHTML = `
        <div class="col-12 text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Загрузка...</span>
            </div>
            <p class="mt-2">Загружаем букеты...</p>
        </div>
    `;

  try {
    let bouquets;
    const response = await fetch('http://localhost:8080/api/v1/bouquets', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.ok) {
      bouquets = await response.json();
      console.log('✅ Получены букеты:', bouquets.length, 'шт');
    } else {
      console.warn('⚠️ API вернул ошибку:', response.status);
      throw new Error(`HTTP ${response.status}`);
    }

    if (bouquets && bouquets.length > 0) {
      container.innerHTML = bouquets.map(renderBouquetCard).join('');
    } else {
      container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="bi bi-flower3 display-1 text-muted"></i>
                    <h4 class="mt-3">Нет букетов в базе</h4>
                    <p class="text-muted">Добавьте букеты через админку</p>
                </div>
            `;
    }

  } catch (error) {
    console.error('❌ Ошибка загрузки букетов:', error);

    // Тестовые данные
    const testBouquets = [
      { id: 1, name: "Барвинковые облака", price: 2200, description: "Нежные весенние цветы" },
      { id: 2, name: "Яркие мечты", price: 2800, description: "Яркие летние краски" },
      { id: 3, name: "Утренний рассвет", price: 2500, description: "Свежий утренний букет" },
      { id: 4, name: "Нежный романс", price: 2300, description: "Романтическая композиция" },
      { id: 5, name: "Садовое наслаждение", price: 2600, description: "Букет из садовых цветов" },
      { id: 6, name: "Осеннее сияние", price: 2700, description: "Теплые осенние тона" }
    ];

    container.innerHTML = testBouquets.map(renderBouquetCard).join('');

    const errorAlert = document.createElement('div');
    errorAlert.className = 'alert alert-warning alert-dismissible fade show mt-3';
    errorAlert.innerHTML = `
            <i class="bi bi-exclamation-triangle"></i>
            <strong>Внимание:</strong> Используются демонстрационные данные
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
    container.parentNode.insertBefore(errorAlert, container);
  }
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
  renderAuthButtons();
  loadBouquets();
});

function getBouquetImagePath(bouquet) {
  if (!bouquet || !bouquet.imageUrl) {
    return 'assets/bouquets/default.jpg';
  }

  // Убираем слеш в начале если есть
  const filename = bouquet.imageUrl.replace(/^\//, '');

  // Возвращаем путь в папке assets/bouquets/
  return `assets/bouquets/${filename}`;
}


// Тест функции (можно удалить после проверки)
console.log('Тест преобразования названий:');
const testNames = [
  'Барвинковые облака',
  'Яркие мечты!',
  'Утренний рассвет',
  'Нежный романс',
  'Садовое наслаждение',
  'Осеннее сияние'
];
testNames.forEach(name => {
  console.log(`${name} → ${getBouquetImagePath(name)}`);
});
