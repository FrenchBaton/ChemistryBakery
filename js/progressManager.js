class ProgressManager{
    #dm

    constructor(dm){
        this.#dm = dm
    }

    unlockAtom(atomic_number){
        console.log("ProgressManager: unlock atom with num: " + atomic_number)
        this.#dm.setTStatusInfo(atomic_number)
    }
    get allUnlock(){
        let allInf = this.#dm.getAtomInfoAll()
        let unlockInf = allInf.filter(inf => inf.status == true)
        return unlockInf
    }
    get allLock(){
        let allInf = this.#dm.getAtomInfoAll()
        let lockInf = allInf.filter(inf => inf.status == false)
        return lockInf
    }

    get countUnlock(){
        return this.allUnlock.length
    }
}

const ELEMENT_CLASSES = {
    metals: {
        groups: ['alkali', 'alkaline-earth', 'transition', 'post-transition', 'lanthanides', 'actinides']
    },
    metalloids: {
        groups: ['metalloids']
    },
    nonmetals: {
        groups: ['hydrogen', 'reactive-nonmetals', 'halogens']
    },
    'noble-gases': {
        groups: ['noble-gases']
    }
};

const ELEMENT_GROUPS = {
    // 01. Металлы (91)
    alkali: ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'], // 6
    'alkaline-earth': ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'], // 6
    transition: [
        'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
        'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd',
        'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
        'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn'
    ], // 38
    'post-transition': ['Al', 'Ga', 'In', 'Sn', 'Tl', 'Pb', 'Bi', 'Nh', 'Fl', 'Mc', 'Lv'], // 11
    lanthanides: ['La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu'], // 15
    actinides: ['Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr'], // 15

    // 02. Полуметаллы (7)
    metalloids: ['B', 'Si', 'Ge', 'As', 'Sb', 'Te', 'Po'], // 7

    // 03. Неметаллы (13)
    hydrogen: ['H'], // 1
    'reactive-nonmetals': ['C', 'N', 'O', 'P', 'S', 'Se'], // 6
    halogens: ['F', 'Cl', 'Br', 'I', 'At', 'Ts'], // 6

    // 04. Благородные газы (7)
    'noble-gases': ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'] // 7
};

// Карта атомных номеров на случай, если в массиве приходят числа (1..118)
const SYMBOL_BY_NUMBER = [
    null,
    'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
    'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
    'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
    'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr',
    'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn',
    'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd',
    'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb',
    'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
    'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th',
    'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm',
    'Md', 'No', 'Lr', 'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds',
    'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og'
];

// Обратная карта: символ -> атомный номер (1..118)
const NUMBER_BY_SYMBOL = SYMBOL_BY_NUMBER.reduce((map, symbol, index) => {
    if (symbol) map[symbol] = index;
    return map;
}, {});

// Приводит входной массив (строки, числа или объекты из dm) к Set уникальных символов
function normalizeUnlockedSet(unlockedElements = []) {
    const result = new Set();

    if (!unlockedElements) return result;

    let list;
    if (Array.isArray(unlockedElements) || unlockedElements instanceof Set) {
        list = unlockedElements;
    } else if (typeof unlockedElements === 'object') {
        list = Object.keys(unlockedElements).filter((key) => Boolean(unlockedElements[key]));
    } else {
        console.warn('Ожидался массив элементов, но получено:', unlockedElements);
        return result;
    }

    for (const item of list) {
        if (typeof item === 'string') {
            result.add(item.trim());
        } else if (typeof item === 'number' && SYMBOL_BY_NUMBER[item]) {
            result.add(SYMBOL_BY_NUMBER[item]);
        } else if (item && typeof item === 'object') {
            if (typeof item.symbol === 'string') {
                result.add(item.symbol.trim());
            } else if (typeof item.atomicNumber === 'number' && SYMBOL_BY_NUMBER[item.atomicNumber]) {
                result.add(SYMBOL_BY_NUMBER[item.atomicNumber]);
            } else if (typeof item.atomic_number === 'number' && SYMBOL_BY_NUMBER[item.atomic_number]) {
                result.add(SYMBOL_BY_NUMBER[item.atomic_number]);
            }
        }
    }

    return result;
}

function setElementsProgress(unlockedCount, nextHintText) {
    const TOTAL_ELEMENTS = 118;

    const countEl = document.getElementById('unlocked-elements-count');
    const fillEl = document.getElementById('unlocked-elements-progress');
    const trackEl = document.querySelector('.unlock-progress-track[role="progressbar"]');
    const nextLabelEl = document.getElementById('next-unlock-label');

    const safeCount = Math.max(0, Math.min(TOTAL_ELEMENTS, Number(unlockedCount) || 0));
    const percent = (safeCount / TOTAL_ELEMENTS) * 100;

    if (countEl) {
        countEl.textContent = String(safeCount);
    }

    if (fillEl) {
        fillEl.style.width = `${percent}%`;
    }

    if (trackEl) {
        trackEl.setAttribute('aria-valuenow', String(safeCount));
    }

    if (nextLabelEl && nextHintText) {
        nextLabelEl.textContent = nextHintText;
    }
}

// Общий хелпер для обновления любого прогресс-бара внутри контейнера
function updateBarUI(containerEl, unlockedCount, totalCount) {
    if (!containerEl) return;

    const safeTotal = Math.max(1, Number(totalCount) || 1);
    const safeCount = Math.max(0, Math.min(safeTotal, Number(unlockedCount) || 0));
    const percent = (safeCount / safeTotal) * 100;

    const countEl = containerEl.querySelector('.group-progress-count');
    const fillEl = containerEl.querySelector('.group-progress-fill');

    if (countEl) {
        countEl.textContent = `${safeCount} / ${safeTotal}`;
    }

    if (fillEl) {
        fillEl.style.width = `${percent.toFixed(2)}%`;
    }
}

// 1. Обновление конкретной подгруппы (по ключу из ELEMENT_GROUPS)
function setGroupProgress(groupKey, unlockedElements) {
    const groupSymbols = ELEMENT_GROUPS[groupKey];
    if (!groupSymbols) return;

    const unlockedSet = normalizeUnlockedSet(unlockedElements);
    const unlockedCount = groupSymbols.filter((symbol) => unlockedSet.has(symbol)).length;

    const itemEl = document.querySelector(`.group-progress-item[data-group="${groupKey}"]`);
    updateBarUI(itemEl, unlockedCount, groupSymbols.length);
}

// 2. Обновление конкретного класса и всех его вложенных подгрупп
function setClassProgress(classKey, unlockedElements) {
    const classConfig = ELEMENT_CLASSES[classKey];
    if (!classConfig) return;

    const unlockedSet = normalizeUnlockedSet(unlockedElements);
    let classUnlocked = 0;
    let classTotal = 0;

    for (const groupKey of classConfig.groups) {
        const groupSymbols = ELEMENT_GROUPS[groupKey];
        const unlockedInGroup = groupSymbols.filter((symbol) => unlockedSet.has(symbol)).length;

        classUnlocked += unlockedInGroup;
        classTotal += groupSymbols.length;

        const itemEl = document.querySelector(`.group-progress-item[data-group="${groupKey}"]`);
        updateBarUI(itemEl, unlockedInGroup, groupSymbols.length);
    }

    const classMainEl = document.querySelector(`.progress-class[data-class="${classKey}"] .progress-class-main`);
    updateBarUI(classMainEl, classUnlocked, classTotal);
}

// 3. Обновление общего прогресса в карточке (#unlocked-total и #unlocked-total-fill)
function setSidebarTotalProgress(unlockedElements) {
    const TOTAL_ELEMENTS = 118;
    const unlockedSet = normalizeUnlockedSet(unlockedElements);
    const safeCount = Math.min(TOTAL_ELEMENTS, unlockedSet.size);
    const percent = (safeCount / TOTAL_ELEMENTS) * 100;

    const countEl = document.getElementById('unlocked-total');
    const fillEl = document.getElementById('unlocked-total-fill');

    if (countEl) {
        countEl.textContent = `${safeCount} / ${TOTAL_ELEMENTS}`;
    }

    if (fillEl) {
        fillEl.style.width = `${percent.toFixed(2)}%`;
    }
}

// 4. Отдельные удобные функции под каждый класс
const setMetalsProgress = (unlockedElements) => setClassProgress('metals', unlockedElements);
const setMetalloidsProgress = (unlockedElements) => setClassProgress('metalloids', unlockedElements);
const setNonmetalsProgress = (unlockedElements) => setClassProgress('nonmetals', unlockedElements);
const setNobleGasesProgress = (unlockedElements) => setClassProgress('noble-gases', unlockedElements);

// 5. Обновление всех шкал и мини-таблицы на странице профиля (home.html)
function updateHomeProgress(unlockedElements) {
    const TOTAL_ELEMENTS = 118;
    const unlockedSet = normalizeUnlockedSet(unlockedElements);
    const unlockedNumbers = new Set();

    for (const symbol of unlockedSet) {
        if (NUMBER_BY_SYMBOL[symbol]) {
            unlockedNumbers.add(NUMBER_BY_SYMBOL[symbol]);
        }
    }

    const unlockedCount = Math.min(TOTAL_ELEMENTS, unlockedNumbers.size);
    const remainingCount = TOTAL_ELEMENTS - unlockedCount;
    const percentExact = (unlockedCount / TOTAL_ELEMENTS) * 100;
    const percentLabel = `${Math.round(percentExact)}%`;

    // Карточка «Мои достижения» (круговая шкала + полоска)
    const progressCircle = document.querySelector('.progress-circle');
    if (progressCircle) {
        progressCircle.style.setProperty('--progress', `${percentExact.toFixed(2)}%`);
        const circleValue = progressCircle.querySelector('strong');
        if (circleValue) circleValue.textContent = percentLabel;
    }

    const progressNumbersValue = document.querySelector('.progress-numbers strong');
    if (progressNumbersValue) {
        progressNumbersValue.textContent = String(unlockedCount);
    }

    const progressBarFill = document.querySelector('.progress-bar-fill');
    if (progressBarFill) {
        progressBarFill.style.width = `${percentExact.toFixed(2)}%`;
    }

    const progressFootnote = document.querySelector('.progress-footnote');
    if (progressFootnote) {
        progressFootnote.textContent = remainingCount > 0
            ? `Осталось открыть ещё ${remainingCount} элементов`
            : 'Все элементы таблицы открыты!';
    }

    // Карточка статистики «Изучено элементов»
    const firstStatValue = document.querySelector('.statistics-grid .stat-card .stat-value');
    if (firstStatValue) {
        firstStatValue.textContent = String(unlockedCount);
    }

    // Блок «Продолжить обучение»
    const learningPercent = document.querySelector('.learning-progress-info strong');
    if (learningPercent) {
        learningPercent.textContent = percentLabel;
    }

    const learningFill = document.querySelector('.learning-progress-fill');
    if (learningFill) {
        learningFill.style.width = `${percentExact.toFixed(2)}%`;
    }

    // Мини-таблица (элементы 1..36)
    const miniCells = document.querySelectorAll('.mini-periodic-table .element-cell');
    miniCells.forEach((cell) => {
        const numText = cell.querySelector('small')?.textContent?.trim();
        const atomicNumber = Number(numText);
        if (!atomicNumber) return;

        const isUnlocked = unlockedNumbers.has(atomicNumber);
        cell.classList.toggle('element-active', isUnlocked);
        cell.classList.toggle('element-muted', !isUnlocked);
    });
}

function updateAllProgressBars(unlockedElements, nextHintText) {
    const unlockedSet = normalizeUnlockedSet(unlockedElements);
    const unlockedList = Array.from(unlockedSet);

    Object.keys(ELEMENT_CLASSES).forEach((classKey) => {
        setClassProgress(classKey, unlockedList);
    });

    setSidebarTotalProgress(unlockedList);
    updateHomeProgress(unlockedList);

    if (typeof setElementsProgress === 'function') {
        setElementsProgress(unlockedList.length, nextHintText);
    }
}

dm.ready.then(() => {
    pm = new ProgressManager(dm);

    // Передаём именно массив открытых элементов из pm.allUnlock, а не число
    updateAllProgressBars(pm.allUnlock);

    // pm.unlockAtom(1);
    // pm.unlockAtom(2);
    // pm.unlockAtom(4);
});

(function initSidebarDragAndDrop() {
    const container = document.querySelector('.sidebar-info');
    if (!container) return;

    const STORAGE_KEY = 'sidebar_cards_order_v1';
    const cards = Array.from(container.querySelectorAll(':scope > .sidebar-card'));

    // Даём каждой карточке стабильный ключ для сохранения порядка (по aria-labelledby)
    cards.forEach((card, index) => {
        if (!card.dataset.cardId) {
            card.dataset.cardId = card.getAttribute('aria-labelledby') || `sidebar-card-${index}`;
        }
        card.setAttribute('draggable', 'true');
    });

    // Восстанавливаем сохранённый порядок при загрузке
    function restoreOrder() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            if (!Array.isArray(saved) || !saved.length) return;

            saved.forEach((id) => {
                const card = container.querySelector(`:scope > .sidebar-card[data-card-id="${id}"]`);
                if (card) container.appendChild(card);
            });
        } catch (_) {
            // Если localStorage недоступен или повреждён — оставляем порядок из HTML
        }
    }

    // Сохраняем текущий порядок карточек
    function saveOrder() {
        const order = Array.from(container.querySelectorAll(':scope > .sidebar-card'))
            .map((card) => card.dataset.cardId);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
        } catch (_) {}
    }

    // Определяем, перед какой карточкой нужно вставить перетягиваемый элемент
    function getDragAfterElement(parent, mouseY) {
        const otherCards = Array.from(parent.querySelectorAll(':scope > .sidebar-card:not(.is-dragging)'));

        return otherCards.reduce(
            (closest, card) => {
                const box = card.getBoundingClientRect();
                const offset = mouseY - box.top - box.height / 2;

                if (offset < 0 && offset > closest.offset) {
                    return { offset, element: card };
                }
                return closest;
            },
            { offset: Number.NEGATIVE_INFINITY, element: null }
        ).element;
    }

    let draggedCard = null;

    container.addEventListener('dragstart', (event) => {
        const card = event.target.closest('.sidebar-card');
        if (!card || card.parentElement !== container) return;

        draggedCard = card;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', card.dataset.cardId);

        // Задержка на 1 кадр, чтобы браузер снял нормальный "призрак" карточки до затемнения
        requestAnimationFrame(() => card.classList.add('is-dragging'));
    });

    container.addEventListener('dragover', (event) => {
        event.preventDefault();
        if (!draggedCard) return;

        event.dataTransfer.dropEffect = 'move';

        const afterElement = getDragAfterElement(container, event.clientY);
        if (afterElement == null) {
            container.appendChild(draggedCard);
        } else if (afterElement !== draggedCard) {
            container.insertBefore(draggedCard, afterElement);
        }
    });

    container.addEventListener('dragend', () => {
        if (!draggedCard) return;

        draggedCard.classList.remove('is-dragging');
        draggedCard = null;
        saveOrder();
    });

    restoreOrder();
})();