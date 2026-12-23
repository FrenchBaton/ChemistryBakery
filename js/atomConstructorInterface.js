class StatusBadge {
    constructor(elementId, { okText = 'Готово', failText = 'Ещё нет' } = {}) {
        this.el = document.getElementById(elementId);
        this.okText = okText;
        this.failText = failText;
    }

    setReady(isReady, customText = null) {
        if (!this.el) return;

        this.el.classList.toggle('is-mint', isReady);
        this.el.classList.toggle('is-danger', !isReady);
        this.el.textContent = customText ?? (isReady ? this.okText : this.failText);
    }
}

class StagePanel {
    constructor(selector = '.stage-card', fadeDuration = 300) {
        this.cards = [...document.querySelectorAll(selector)];
        this.fadeDuration = fadeDuration;
        this.currentStage = 1;
        this.isTransitioning = false;

        this.render(this.currentStage);
    }

    render(stageNumber) {
        const target = Number(stageNumber);
        this.cards.forEach((card) => {
            const isActive = Number(card.dataset.stage) === target;
            card.hidden = !isActive;
            card.classList.toggle('is-active', isActive);
        });
        this.currentStage = target;
    }

    switchTo(stageNumber) {
        const target = Number(stageNumber);
        if (target === this.currentStage || this.isTransitioning) return;

        const currentCard = this.cards.find(
            (card) => Number(card.dataset.stage) === this.currentStage
        );

        this.isTransitioning = true;

        if (currentCard) {
            currentCard.classList.add('is-fading');
        }

        setTimeout(() => {
            this.render(target);
            if (currentCard) {
                currentCard.classList.remove('is-fading');
            }
            this.isTransitioning = false;
        }, this.fadeDuration);
    }
}

class Stepper {
    constructor(transitionDelay = 1500) {
        this.content = document.getElementById('stepper-content');
        this.finalBanner = document.getElementById('stepper-final');
        this.finalText = document.getElementById('stepper-final-text');
        this.stepButtons = document.querySelectorAll('.step-pill');
        this.feedback = document.getElementById('stepper-feedback');
        this.feedbackText = document.getElementById('stepper-feedback-text');
        this.checkIcon = document.getElementById('stepper-check-icon');

        this.currentStep = 1;
        this.transitionDelay = transitionDelay;
        this.timer = null;

        this.stepMessages = {
            1: 'Добавьте протоны и нейтроны в ядро',
            2: 'Перетащите электроны на оболочки, чтобы атом стал нейтральным'
        };

        this.renderStep();
    }

    renderStep() {
        this.stepButtons.forEach((btn) => {
            const step = Number(btn.dataset.step);
            btn.classList.toggle('is-active', step === this.currentStep);
            btn.classList.toggle('is-completed', step < this.currentStep);
        });

        if (this.feedbackText && this.checkIcon) {
            this.feedbackText.textContent = this.stepMessages[this.currentStep] || '';
            this.checkIcon.hidden = true;
        }
    }

    completeCurrentStep(successMessage = 'Отлично! Переходим дальше...', onAdvance = null) {
        if (this.timer) return;

        if (this.feedbackText && this.checkIcon) {
            this.feedbackText.textContent = successMessage;
            this.checkIcon.hidden = false;
        }

        const currentBtn = [...this.stepButtons].find(
            (btn) => Number(btn.dataset.step) === this.currentStep
        );
        if (currentBtn) {
            currentBtn.classList.add('is-completed');
        }

        const nextStep = this.currentStep + 1;

        // Если это был последний шаг — запускаем финал
        if (!this.stepMessages[nextStep]) {
            this.timer = setTimeout(() => {
                this.showFinal();
                this.timer = null;
            }, this.transitionDelay);
            return;
        }

        this.timer = setTimeout(() => {
            if (typeof onAdvance === 'function') {
                onAdvance(nextStep);
            }
            this.fadeTextAndAdvance(nextStep);
        }, this.transitionDelay);
    }

    fadeTextAndAdvance(nextStep) {
        if (this.feedback) {
            this.feedback.classList.add('is-fading');
        }

        setTimeout(() => {
            this.currentStep = nextStep;
            this.renderStep();

            if (this.feedback) {
                this.feedback.classList.remove('is-fading');
            }
            this.timer = null;
        }, 300);
    }

    // Финальная анимация: всё уплывает вниз, появляется поздравление
    showFinal(message = 'Ура! Вы собрали атом. Очистите поверхность, чтобы продолжить собирать.') {
        if (this.finalText) {
            this.finalText.textContent = message;
        }

        if (this.content) {
            this.content.classList.add('is-leaving');
        }

        if (this.finalBanner) {
            this.finalBanner.hidden = false;
            // Небольшая задержка, чтобы браузер успел применить transition
            requestAnimationFrame(() => {
                this.finalBanner.classList.add('is-visible');
            });
        }
    }

    // Вызывай, когда пользователь очистил поверхность
    reset() {
        clearTimeout(this.timer);
        this.timer = null;
        this.currentStep = 1;

        if (this.finalBanner) {
            this.finalBanner.classList.remove('is-visible');
            this.finalBanner.hidden = true;
        }

        if (this.content) {
            this.content.classList.remove('is-leaving');
        }

        this.renderStep();
    }
}

class StatTarget {
    constructor(valueId, targetId) {
        this.valueEl = document.getElementById(valueId);
        this.targetEl = document.getElementById(targetId);
    }

    // Обновить текущее число
    setValue(value) {
        if (this.valueEl) {
            this.valueEl.textContent = value;
        }
    }

    // Показать целевое число
    showTarget(target) {
        if (!this.targetEl) return;
        this.targetEl.textContent = `/ ${target}`;
        this.targetEl.hidden = false;
    }

    // Скрыть целевое число
    hideTarget() {
        if (!this.targetEl) return;
        this.targetEl.hidden = true;
    }
}

const massStat = new StatTarget('stat-a', 'stat-a-target');

const nucleusBadge = new StatusBadge('nucleus-status', {
    okText: 'Стабильно',
    failText: 'Нестабильно'
});

const assemblyBadge = new StatusBadge('assembly-status', {
    okText: 'Нейтрален',
    failText: 'Заряжен'
});

nucleusBadge.setReady(false);
assemblyBadge.setReady(false);

const stepper = new Stepper(1500);
const stagePanel = new StagePanel('.stage-card', 300);

class AtomConstructorInterface {
    #addProtonBut
    #addNeutronBut
    #addElectronBut
    #buildNucleusBut
    #saveAtomBut
    #resultBut
    #acg
    #ac
    #el
    #mass
    #massNeed
    #testLogs
    #volt

    constructor(acg, ac) {
        this.#addProtonBut = document.querySelector('[data-particle="proton"]')
        this.#addNeutronBut = document.querySelector('[data-particle="neutron"]')
        this.#addElectronBut = document.querySelector('[data-particle="electron"]')
        this.#buildNucleusBut = document.getElementById('try-build-nucleus-btn')
        this.#saveAtomBut = document.getElementById('save-atom-btn')
        this.#resultBut = document.getElementById('result')
        this.#acg = acg
        this.#ac = ac
        this.#mass = 0
        this.#massNeed = 0
        this.#volt = 0
        massStat.hideTarget();
        this.#testLogs = document.getElementById('test-logs')  // -------tmp

        this.#addEvents()
        this.#buttonUpdate(this.#ac.isNucleusReady())
        this.#acg.setNucleusStatus(this.#ac.isNucleusReady())
    }

    // Вспомогательный метод: включает/выключает кнопки "+" и "−" для конкретной частицы
    #setControlsDisabled(target, disabled) {
        document.querySelectorAll(`.ctrl-btn[data-target="${target}"]`).forEach(btn => {
            btn.disabled = disabled;
            btn.classList.toggle('disable', disabled);
        });
    }

    #buttonUpdate(status) {
        if (status === true) {
            // Этап 2: ядро собрано, активны только электроны
            this.#addProtonBut.draggable = false
            this.#addNeutronBut.draggable = false
            this.#addElectronBut.draggable = true

            this.#addProtonBut.classList.add('disable')
            this.#addNeutronBut.classList.add('disable')
            this.#addElectronBut.classList.remove('disable')

            this.#setControlsDisabled('proton', true)
            this.#setControlsDisabled('neutron', true)
            this.#setControlsDisabled('electron', false)
        } else {
            // Этап 1: сборка ядра, активны только протоны и нейтроны
            this.#addProtonBut.draggable = true
            this.#addNeutronBut.draggable = true
            this.#addElectronBut.draggable = false

            this.#addProtonBut.classList.remove('disable')
            this.#addNeutronBut.classList.remove('disable')
            this.#addElectronBut.classList.add('disable')

            this.#setControlsDisabled('proton', false)
            this.#setControlsDisabled('neutron', false)
            this.#setControlsDisabled('electron', true)
        }
    }

    #addEvents() {
        this.#saveAtomBut.addEventListener('click', () => this.#unlockAtom())
        document.querySelector("#check-nucleus-btn").addEventListener('click', () => this.#unlockAtom())
        document.querySelector("#clear-all-btn").addEventListener('click', () => this.#reset())
    }

    addElement(el) {
        switch (el) {
            case 'e':
                if (!this.#ac.isNucleusReady()) return; // нельзя добавлять электроны до сборки ядра
                this.#addElectron()
                break;
            case 'n':
                if (this.#ac.isNucleusReady()) return;  // нельзя менять ядро после сборки
                this.#addNeutron()
                break;
            case 'p':
                if (this.#ac.isNucleusReady()) return;  // нельзя менять ядро после сборки
                this.#addProton()
                break;
            default:
                console.log("ERR AtomConstructorInterface: tried to add incorrect el")
                break;
        }
    }

    removeElement(el) {
        switch (el) {
            case 'e':
                if (!this.#ac.isNucleusReady()) return;
                this.#removeElectron()
                break;
            case 'n':
                if (this.#ac.isNucleusReady()) return;
                this.#removeNeutron()
                break;
            case 'p':
                if (this.#ac.isNucleusReady()) return;
                this.#removeProton()
                break;
            default:
                console.log("ERR AtomConstructorInterface: tried to remove incorrect el")
                break;
        }
    }

    // Синхронизирует счётчики в правой панели (#proton-count, #neutron-count, #electron-count)
    syncCounters() {
        const { p, n, e } = this.#ac.getInPNE();
        const pEl = document.getElementById('proton-count');
        const nEl = document.getElementById('neutron-count');
        const eEl = document.getElementById('electron-count');

        if (pEl) pEl.textContent = p;
        if (nEl) nEl.textContent = n;
        if (eEl) eEl.textContent = e;
    }

    massUpd() {
        massStat.setValue(this.#mass);
        if (this.#massNeed <= 0) {
            massStat.hideTarget();
            return;
        }
        massStat.showTarget(this.#massNeed);
    }

    voltUpd() {
        this.#el = this.#ac.getElement()
        if (this.#el) {
            let { e, p } = this.#ac.getInPNE()
            this.#volt = p - e
        }
        const chargeEl = document.querySelector("#stat-charge");
        if (chargeEl) {
            chargeEl.textContent = this.#volt > 0 ? `+${this.#volt}` : `${this.#volt}`;
        }
    }

    getEnergyLevels() {
        return this.#ac.getEnergyLevels();
    }

    #addNeutron() {
        this.#ac.addNeutron()
        this.#acg.showInfo(this.#ac.getInPNE())
        this.#mass++
        this.massUpd()
        this.syncCounters()
    }

    #addElectron() {
        this.#ac.addElectron()
        this.#acg.showInfo(this.#ac.getInPNE())
        this.voltUpd()
        this.syncCounters()
    }

    #addProton() {
        this.#ac.addProton()
        this.#acg.showInfo(this.#ac.getInPNE())
        this.#mass++
        this.#el = this.#ac.getElement()
        if (this.#el) {
            this.#massNeed = Math.round(this.#el.atomic_mass)
        }
        this.massUpd()
        this.syncCounters()
    }

    #removeNeutron() {
        const { n } = this.#ac.getInPNE();
        if (n <= 0) return;

        if (typeof this.#ac.removeNeutron === 'function') {
            this.#ac.removeNeutron();
        }
        this.#mass = Math.max(0, this.#mass - 1);
        this.#acg.showInfo(this.#ac.getInPNE());
        this.massUpd();
        this.syncCounters();
    }

    #removeProton() {
        const { p } = this.#ac.getInPNE();
        if (p <= 0) return;

        if (typeof this.#ac.removeProton === 'function') {
            this.#ac.removeProton();
        }
        this.#mass = Math.max(0, this.#mass - 1);
        this.#el = this.#ac.getElement();
        this.#massNeed = this.#el ? Math.round(this.#el.atomic_mass) : 0;
        this.#acg.showInfo(this.#ac.getInPNE());
        this.massUpd();
        this.syncCounters();
    }

    #removeElectron() {
        const { e } = this.#ac.getInPNE();
        if (e <= 0) return;

        if (typeof this.#ac.removeElectron === 'function') {
            this.#ac.removeElectron();
        }
        this.#acg.showInfo(this.#ac.getInPNE());
        this.voltUpd();
        this.syncCounters();
    }

    #buildNucleus() {
        if (this.#mass != this.#massNeed || this.#mass === 0) return;

        this.#ac.endNucleus()
        this.#buttonUpdate(this.#ac.isNucleusReady())
        this.#acg.setNucleusStatus(this.#ac.isNucleusReady())
        this.#acg.showNucleus(this.#ac.getAtomVis().symbol, this.#ac.isNucleusReady(), this.#ac.getAtomVis().atomic_number)
        stepper.completeCurrentStep();
        stagePanel.switchTo(2)
        nucleusBadge.setReady(true);
        this.voltUpd()
    }

    #showLogs() {
        this.#ac.showConsole()
    }

    async #unlockAtom() {
        if (!this.#ac.isNucleusReady()) {
            this.#buildNucleus()
            return
        }
        if (this.#volt != 0) return
        let isotope = await this.#ac.getResult();
        pm.unlockAtom(isotope.protons)
        assemblyBadge.setReady(true);
        stepper.showFinal()
    }

    #reset() {
        window.location.reload()
    }

    async #showResult() {
        let isotope = await this.#ac.getResult();
        console.log(this.#ac.getAtomData())
        this.#acg.showInfo(this.#ac.getInPNE())
        this.#acg.showResult(isotope)
    }
}