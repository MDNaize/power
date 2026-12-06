(() => {
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('[data-menu-button]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  const form = document.querySelector('[data-contact-form]');
  const taskField = document.querySelector('#task');
  const priceRows = document.querySelector('[data-price-rows]');
  const toast = document.querySelector('[data-toast]');
  const calculator = document.querySelector('[data-calculator]');
  const galleryDialog = document.querySelector('[data-gallery-dialog]');
  const heroGallery = document.querySelector('[data-hero-gallery]');

  const prices = {
    flat: [
      ['Диагностика неисправности', 'от 1 500 ₽'],
      ['Замена розетки или выключателя', 'от 700 ₽'],
      ['Установка накладной розетки', 'от 900 ₽'],
      ['Монтаж светильника', 'от 1 200 ₽'],
      ['Установка люстры', 'от 1 800 ₽'],
      ['Замена автомата в щите', 'от 1 000 ₽'],
      ['Установка УЗО или дифавтомата', 'от 1 500 ₽'],
      ['Прокладка новой линии', 'от 2 500 ₽'],
      ['Сборка или переделка щита', 'после осмотра']
    ],
    house: [
      ['Диагностика неисправности', 'от 1 800 ₽'],
      ['Замена розетки или выключателя', 'от 800 ₽'],
      ['Монтаж уличной розетки', 'от 1 500 ₽'],
      ['Монтаж светильника', 'от 1 300 ₽'],
      ['Установка датчика движения', 'от 1 600 ₽'],
      ['Замена автомата в щите', 'от 1 200 ₽'],
      ['Установка УЗО или дифавтомата', 'от 1 700 ₽'],
      ['Прокладка новой линии', 'от 3 000 ₽'],
      ['Щит и ввод в дом', 'после осмотра']
    ]
  };

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 3200);
  };

  const closeMenu = (returnFocus = false) => {
    if (!menuButton || !mobileMenu) return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
    mobileMenu.classList.remove('open');
    document.body.classList.remove('menu-open');
    if (returnFocus && wasOpen) menuButton.focus();
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
    mobileMenu?.classList.toggle('open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu(true);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 780) closeMenu(false);
  });

  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const renderPrices = (mode) => {
    if (!priceRows) return;
    priceRows.innerHTML = prices[mode]
      .map(([service, price]) => `<div class="price-row"><span>${service}</span><span>${price}</span></div>`)
      .join('');
  };

  renderPrices('flat');
  document.querySelectorAll('[data-price-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-price-mode]').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === button));
      });
      renderPrices(button.dataset.priceMode);
    });
  });

  document.querySelectorAll('[data-task]').forEach((button) => {
    button.addEventListener('click', () => {
      if (taskField) taskField.value = button.dataset.task || '';
      const calcChoice = button.dataset.calcChoice;
      const calcInput = calculator?.querySelector(`input[name="calc-task"][value="${calcChoice}"]`);
      if (calcInput) {
        calcInput.checked = true;
        calcInput.dispatchEvent(new Event('change', { bubbles: true }));
        showCalculatorStep(1);
        document.querySelector('#calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => calcInput.focus(), 650);
        showToast('Задача добавлена в калькулятор');
      } else {
        document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => taskField?.focus(), 650);
        showToast('Задача добавлена в форму');
      }
    });
  });

  document.querySelectorAll('[data-gallery-open]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!galleryDialog) return;
      const image = galleryDialog.querySelector('[data-gallery-dialog-image]');
      const caption = galleryDialog.querySelector('[data-gallery-dialog-caption]');
      const sourceImage = button.querySelector('img');
      if (image) {
        image.src = button.dataset.gallerySrc || sourceImage?.src || '';
        image.alt = sourceImage?.alt || '';
      }
      if (caption) caption.textContent = button.dataset.galleryCaption || '';
      if (typeof galleryDialog.showModal === 'function') galleryDialog.showModal();
      else galleryDialog.setAttribute('open', '');
    });
  });

  galleryDialog?.querySelector('[data-gallery-close]')?.addEventListener('click', () => galleryDialog.close());
  galleryDialog?.addEventListener('click', (event) => {
    if (event.target === galleryDialog) galleryDialog.close();
  });

  if (heroGallery) {
    const heroImage = heroGallery.querySelector('[data-hero-image]');
    const heroTitle = heroGallery.querySelector('[data-hero-title]');
    const heroSubtitle = heroGallery.querySelector('[data-hero-subtitle]');
    const heroThumbs = [...heroGallery.querySelectorAll('[data-hero-thumb]')];
    let activeHeroIndex = 0;
    let heroTimer;

    const showHeroImage = (index) => {
      const thumb = heroThumbs[index];
      if (!thumb || !heroImage) return;
      activeHeroIndex = index;
      heroImage.classList.add('is-changing');
      window.setTimeout(() => {
        heroImage.src = thumb.dataset.src || '';
        heroImage.srcset = thumb.dataset.srcset || '';
        heroImage.alt = thumb.dataset.alt || '';
        if (heroTitle) heroTitle.textContent = thumb.dataset.title || '';
        if (heroSubtitle) heroSubtitle.textContent = thumb.dataset.subtitle || '';
        heroThumbs.forEach((item, itemIndex) => {
          const isActive = itemIndex === index;
          item.classList.toggle('is-active', isActive);
          item.setAttribute('aria-pressed', String(isActive));
        });
        heroImage.classList.remove('is-changing');
      }, 150);
    };

    const stopHeroRotation = () => window.clearInterval(heroTimer);
    const startHeroRotation = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stopHeroRotation();
      heroTimer = window.setInterval(() => showHeroImage((activeHeroIndex + 1) % heroThumbs.length), 5200);
    };

    heroThumbs.forEach((thumb, index) => {
      thumb.addEventListener('click', () => {
        showHeroImage(index);
        startHeroRotation();
      });
    });
    heroGallery.addEventListener('mouseenter', stopHeroRotation);
    heroGallery.addEventListener('mouseleave', startHeroRotation);
    heroGallery.addEventListener('focusin', stopHeroRotation);
    heroGallery.addEventListener('focusout', startHeroRotation);
    startHeroRotation();
  }

  const calcSteps = calculator ? [...calculator.querySelectorAll('[data-calc-step]')] : [];
  const calcResult = calculator?.querySelector('[data-calc-result]');
  const calcCurrent = calculator?.querySelector('[data-calc-current]');
  const calcProgress = calculator?.querySelector('[data-calc-progress]');
  const calcError = calculator?.querySelector('[data-calc-error]');
  let activeCalcStep = 1;
  let lastCalculation = null;

  function showCalculatorStep(step, focus = false) {
    if (!calculator) return;
    activeCalcStep = Math.max(1, Math.min(3, step));
    calcResult?.classList.remove('show');
    calcSteps.forEach((item) => item.classList.toggle('is-active', Number(item.dataset.calcStep) === activeCalcStep));
    if (calcCurrent) calcCurrent.textContent = String(activeCalcStep);
    if (calcProgress) calcProgress.style.width = `${activeCalcStep * 33.333}%`;
    if (focus) calcSteps.find((item) => Number(item.dataset.calcStep) === activeCalcStep)?.querySelector('legend')?.focus?.();
  }

  calculator?.querySelectorAll('input[name="calc-task"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (calcError) calcError.textContent = '';
    });
  });

  calculator?.querySelectorAll('[data-calc-next]').forEach((button) => {
    button.addEventListener('click', () => {
      if (activeCalcStep === 1 && !calculator.querySelector('input[name="calc-task"]:checked')) {
        if (calcError) calcError.textContent = 'Выберите задачу, чтобы продолжить.';
        calculator.querySelector('input[name="calc-task"]')?.focus();
        return;
      }
      showCalculatorStep(activeCalcStep + 1, true);
    });
  });

  calculator?.querySelectorAll('[data-calc-back]').forEach((button) => {
    button.addEventListener('click', () => showCalculatorStep(activeCalcStep - 1, true));
  });

  const roundHundreds = (value) => Math.max(100, Math.round(value / 100) * 100);
  const formatMoney = (value) => new Intl.NumberFormat('ru-RU').format(value);

  calculator?.querySelector('[data-calc-finish]')?.addEventListener('click', () => {
    const task = calculator.querySelector('input[name="calc-task"]:checked');
    const object = calculator.querySelector('input[name="calc-object"]:checked');
    const speed = calculator.querySelector('input[name="calc-speed"]:checked');
    if (!task || !object || !speed) return;

    const factor = Number(object.dataset.factor || 1) * Number(speed.dataset.factor || 1);
    const min = roundHundreds(Number(task.dataset.min || 0) * factor);
    const max = roundHundreds(Number(task.dataset.max || 0) * factor);
    const title = task.dataset.title || 'Электромонтажные работы';
    lastCalculation = { title, object: object.value, speed: speed.value, min, max };

    const price = calculator.querySelector('[data-calc-price]');
    const summary = calculator.querySelector('[data-calc-summary]');
    if (price) price.textContent = `от ${formatMoney(min)} до ${formatMoney(max)} ₽`;
    if (summary) summary.textContent = `${title} · ${object.value} · ${speed.value}`;
    calcSteps.forEach((item) => item.classList.remove('is-active'));
    calcResult?.classList.add('show');
    if (calcCurrent) calcCurrent.textContent = '3';
    if (calcProgress) calcProgress.style.width = '100%';
    calcResult?.querySelector('[data-calc-to-form]')?.focus();
  });

  calculator?.querySelector('[data-calc-restart]')?.addEventListener('click', () => showCalculatorStep(1, true));

  calculator?.querySelector('[data-calc-to-form]')?.addEventListener('click', () => {
    if (!lastCalculation || !taskField) return;
    const { title, object, speed, min, max } = lastCalculation;
    taskField.value = `${title}. Объект: ${object}. Срок: ${speed}. Ориентир калькулятора: ${formatMoney(min)}–${formatMoney(max)} ₽.`;
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => taskField.focus(), 650);
    showToast('Расчёт перенесён в заявку');
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
  }

  const validators = {
    name: (value) => value.trim().length >= 2 ? '' : 'Укажите имя — хотя бы 2 символа.',
    phone: (value) => value.replace(/\D/g, '').length >= 10 ? '' : 'Укажите номер телефона полностью.',
    task: (value) => value.trim().length >= 8 ? '' : 'Опишите задачу немного подробнее.'
  };

  const validateField = (field) => {
    const error = validators[field.name]?.(field.value) || '';
    field.setAttribute('aria-invalid', String(Boolean(error)));
    field.setAttribute('aria-describedby', `${field.name}-error`);
    const errorNode = document.querySelector(`#${field.name}-error`);
    if (errorNode) errorNode.textContent = error;
    return !error;
  };

  form?.querySelectorAll('input[required], textarea[required]').forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll('input[required], textarea[required]')];
    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) {
      fields.find((field) => field.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }

    const data = new FormData(form);
    const message = [
      'Заявка с сайта ЛИНИЯ 220',
      `Имя: ${data.get('name')}`,
      `Телефон: ${data.get('phone')}`,
      `Удобно ответить: ${data.get('reply')}`,
      `Задача: ${data.get('task')}`
    ].join('\n');

    const status = form.querySelector('[data-form-status]');
    let copied = false;
    try {
      await navigator.clipboard.writeText(message);
      copied = true;
    } catch (_) {
      copied = false;
    }

    if (status) {
      status.textContent = copied
        ? 'Заявка подготовлена и скопирована. После добавления телефона или мессенджера её можно будет отправить мастеру одним нажатием.'
        : 'Заявка подготовлена. Для реальной отправки осталось добавить контакт мастера.';
      status.classList.add('show');
    }
    showToast(copied ? 'Текст заявки скопирован' : 'Заявка подготовлена');
  });

  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
