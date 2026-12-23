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


dm.ready.then(() => {
  pm = new ProgressManager(dm)

  setElementsProgress(pm.countUnlock);

//   pm.unlockAtom(1)
//   pm.unlockAtom(2)
//   pm.unlockAtom(4)
});




