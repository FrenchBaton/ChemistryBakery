class AtomDataChecker{
    isValid(atomData){
        let symb = (dm.getVisual(atomData.atomic_number)).symbol
        console.log(symb)

        if (!symb) {return false}

        let pseService = new PSEInfoService(symb)
        pseService.ready.then(() => {
            let [p, n, e] = [atomData.atomic_number,atomData.neutrons, atomData.electrons]
            console.log({p, n, e})
            console.log(pseService.getInfo({p, n, e}))
        });
        return true
    }
}

class NucleusStatusChecker{
    isStably(Nucleus){
        return false
    }
    countStablyProtons(Nucleus){
        return 0
    }
}

class EnergyLevelCalc{
    calc(energyLevels){
        let electrons = 0
        energyLevels.forEach(lvl => {
            electrons += lvl.electrons
        });
        return electrons
    }
}

class AtomCalc{
    #energyLvlCalc
    constructor(){
        this.#energyLvlCalc = new EnergyLevelCalc
    }
    calc(nucleus, energyLevels){
        let {protons,neutrons} = nucleus.rezalt
        let electrons = this.#energyLvlCalc.calc(energyLevels)
        let isotope = {mass:(protons+neutrons),num:protons}
        let charge = (protons - electrons)

        return {atomic_number:protons,neutrons:neutrons,electrons:electrons,charge:charge,isotope:isotope}
    }
    // findAtom(RawAtomData, AtomData): bool
    calcInPNE(nucleus, energyLevels){
        let {protons,neutrons} = nucleus.rezalt
        let electrons = this.#energyLvlCalc.calc(energyLevels)
        return {p:protons, n:neutrons, e:electrons}
    }
}
let aCalc = new AtomCalc
let adChecker = new AtomDataChecker
let nsChecker = new NucleusStatusChecker
