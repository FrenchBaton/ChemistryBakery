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
    get allUnlock(){
        let allInf = this.#dm.getAtomInfoAll()
        let lockInf = allInf.filter(inf => inf.status == false)
        return lockInf
    }
}

dm.ready.then(() => {
  pm = new ProgressManager(dm)

//   pm.unlockAtom(1)
//   pm.unlockAtom(2)
//   pm.unlockAtom(4)
});

