(() => {
  'use strict';

  // 1. Переопределение свойств Page Visibility API
  const overrideProperty = (obj, prop, value) => {
    try {
      Object.defineProperty(obj, prop, {
        get: () => value,
        configurable: true
      });
    } catch (e) {
      // Игнорируем ошибки, если свойство уже заблокировано
    }
  };

  overrideProperty(Document.prototype, 'hidden', false);
  overrideProperty(Document.prototype, 'visibilityState', 'visible');
  overrideProperty(document, 'hidden', false);
  overrideProperty(document, 'visibilityState', 'visible');

  // Поддержка устаревших вендорных префиксов (на случай старых скриптов)
  overrideProperty(Document.prototype, 'webkitHidden', false);
  overrideProperty(Document.prototype, 'webkitVisibilityState', 'visible');
  overrideProperty(Document.prototype, 'mozHidden', false);
  overrideProperty(Document.prototype, 'mozVisibilityState', 'visible');

  // 2. Подмена метода document.hasFocus()
  Document.prototype.hasFocus = function () {
    return true;
  };
  document.hasFocus = function () {
    return true;
  };

  // 3. Блокировка событий смены видимости и фокуса
  const blockedEvents = [
    'visibilitychange',
    'webkitvisibilitychange',
    'mozvisibilitychange',
    'blur',
    'focus',
    'focusin',
    'focusout'
  ];

  const stopEvent = (e) => {
    // Разрешаем события focus/blur для полей ввода (input, textarea и т.д.),
    // иначе на сайтах перестанет работать ввод текста и выпадающие списки.
    if (
      (e.type === 'blur' || e.type === 'focus' || e.type === 'focusin' || e.type === 'focusout') &&
      e.target !== window &&
      e.target !== document
    ) {
      return;
    }

    e.stopImmediatePropagation();
    e.stopPropagation();
  };

  blockedEvents.forEach((eventName) => {
    window.addEventListener(eventName, stopEvent, true);
    document.addEventListener(eventName, stopEvent, true);
  });

  // 4. Блокировка прямой записи в свойства-обработчики (например, window.onblur = ...)
  const blockEventHandler = (obj, prop) => {
    try {
      Object.defineProperty(obj, prop, {
        get: () => null,
        set: () => {},
        configurable: true
      });
    } catch (e) {}
  };

  ['onblur', 'onfocus'].forEach((prop) => {
    blockEventHandler(window, prop);
    blockEventHandler(document, prop);
  });
  blockEventHandler(document, 'onvisibilitychange');
})();