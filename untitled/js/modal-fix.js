// js/modal-fix.js - ПРОСТОЙ ФАЙЛ ДЛЯ ИСПРАВЛЕНИЯ МОДАЛКИ

document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 Modal fix loaded');

  // Обработчик кликов на ВСЕ кнопки подписки (делегирование событий)
  document.body.addEventListener('click', function(event) {
    // Если кликнули на кнопку "Оформить подписку"
    const subscribeBtn = event.target.closest('.bouquet-subscribe-btn');
    if (subscribeBtn) {
      event.preventDefault();
      event.stopPropagation();

      const bouquetId = subscribeBtn.dataset.bouquetId;
      const bouquetName = subscribeBtn.dataset.bouquetName;

      console.log('🎯 Клик на подписку:', bouquetId, bouquetName);

      // ПЕРЕНАПРАВЛЯЕМ СРАЗУ НА ПРОФИЛЬ
      window.location.href = `profile.html?tab=subscriptions&bouquet=${bouquetId}&name=${encodeURIComponent(bouquetName)}`;
      return;
    }

    // Если кликнули на кнопку "Войти для заказа"
    const loginBtn = event.target.closest('.btn-outline-primary');
    if (loginBtn && loginBtn.href && loginBtn.href.includes('login.html')) {
      // Это обычная ссылка, браузер сам обработает
      return;
    }
  });

  // Обработчик кнопок в шапке
  document.body.addEventListener('click', function(event) {
    // Кнопка выхода
    if (event.target.closest('#logoutBtn')) {
      event.preventDefault();
      localStorage.removeItem('jwtToken');
      window.location.reload();
    }

    // Кнопки входа/регистрации (уже работают как ссылки)
  });
});
