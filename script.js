// Перемикач світлої / темної теми
const themeToggle = document.querySelector('.theme-toggle');
const root = document.documentElement;

function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', theme === 'dark');
}

// Синхронізуємо кнопку з темою, яку вже встановив theme.js
applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);

    try {
        localStorage.setItem('theme', next); // запам'ятовуємо вибір
    } catch (error) {
        // якщо localStorage недоступний — тема просто не збережеться
    }
});

// Бургер-меню для мобільної версії
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');

function setMenu(open) {
    nav.classList.toggle('nav--open', open);
    burger.classList.toggle('burger--open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
}

// Відкрити / закрити меню по кліку на кнопку
burger.addEventListener('click', () => {
    setMenu(!nav.classList.contains('nav--open'));
});

// Закрити меню після переходу за посиланням-якорем
nav.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
});

// Закрити меню клавішею Escape
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        setMenu(false);
    }
});

// Кнопка «нагору»: з'являється, коли сторінку прокручено нижче 400px
const toTop = document.querySelector('.to-top');

function updateToTop() {
    toTop.classList.toggle('to-top--visible', window.scrollY > 400);
}

// Підсвітка активного пункту меню при прокрутці
const sections = document.querySelectorAll('.genre');
const navLinks = document.querySelectorAll('.nav__link');

function updateActiveLink() {
    // Секція вважається активною, коли її верх піднявся вище третини екрана
    const line = window.innerHeight / 3;
    let currentId = null;

    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) {
            currentId = section.id;
        }
    });

    navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('nav__link--active', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'true');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

// Анімація появи карток при прокрутці (спрацьовує щоразу, а не один раз)
const cards = document.querySelectorAll('.card');

if ('IntersectionObserver' in window) {
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.intersectionRatio >= 0.15) {
                // Картку видно хоча б на 15% — показуємо з анімацією
                entry.target.classList.add('card--visible');
            } else if (!entry.isIntersecting) {
                // Картка повністю пішла з екрана — ховаємо,
                // щоб наступного разу анімація програлася знову
                entry.target.classList.remove('card--visible');
            }
            // Різні пороги для показу (15%) і приховування (0%) потрібні,
            // щоб картка біля краю екрана не «блимала» під час анімації.
        });
    }, {
        threshold: [0, 0.15],
        rootMargin: '0px 0px -40px 0px'  // трохи раніше нижнього краю
    });

    cards.forEach((card) => cardObserver.observe(card));
} else {
    // Старий браузер — просто показуємо всі картки
    cards.forEach((card) => card.classList.add('card--visible'));
}

// Модальне вікно з описом фільму
const modal = document.querySelector('.modal');
const modalImg = modal.querySelector('.modal__img');
const modalGenre = modal.querySelector('.modal__genre');
const modalTitle = modal.querySelector('.modal__title');
const modalMeta = modal.querySelector('.modal__meta');
const modalDetails = modal.querySelector('.modal__details');

function openModal(card) {
    const section = card.closest('.genre');
    const poster = card.querySelector('.card__img');

    // Колір жанру: даємо вікну той самий клас, що й секції (напр. genre--drama)
    const genreClass = [...section.classList].find((name) => name.startsWith('genre--'));
    modal.className = 'modal ' + genreClass;

    // Переносимо дані з картки у вікно
    modalImg.src = poster.src;
    modalImg.alt = poster.alt;
    modalGenre.textContent = section.querySelector('.genre__title').textContent
        + ' · ' + card.querySelector('.card__year').textContent;
    modalTitle.textContent = card.querySelector('.card__title').textContent;
    modalMeta.textContent = card.querySelector('.card__meta').textContent;

    // Копія прихованого блоку з деталями
    const details = card.querySelector('.card__details').cloneNode(true);
    details.hidden = false;
    modalDetails.replaceChildren(details);

    modal.showModal(); // відкриває вікно, блокує решту сторінки, Esc закриває
}

cards.forEach((card) => {
    const title = card.querySelector('.card__title').textContent;

    // Робимо картку «кнопкою»: на неї можна перейти клавішею Tab
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', 'Детальніше про фільм «' + title + '»');

    card.addEventListener('click', () => openModal(card));

    // Відкриття з клавіатури: Enter або пробіл
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openModal(card);
        }
    });
});

// Закриття: кнопка ×
modal.querySelector('.modal__close').addEventListener('click', () => modal.close());

// Закриття: клік по затемненому фону навколо вікна
modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.close();
    }
});

// Один обробник прокрутки для всього
function onScroll() {
    updateToTop();
    updateActiveLink();
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', updateActiveLink);
onScroll(); // перевірка одразу, якщо сторінку перезавантажили посередині
