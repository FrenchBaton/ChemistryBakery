class AtomDataChecker{
    async getResult(atomData){
        let symb = (dm.getVisual(atomData.atomic_number)).symbol
        console.log(symb)

        if (!symb) {return false}

        let pseService = new PSEInfoService(symb)

        await pseService.ready;
        let { atomic_number: p, neutrons: n, electrons: e } = atomData;
        console.log("getResult",{p, n, e})
        console.log("getResult",pseService.getInfo({p, n, e}))
        return pseService.getInfo({p, n, e})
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

    async calcIsotope(atomData){
        let inf = await adChecker.getResult(atomData)
        console.log("calcIsotope", inf)
        return inf
    }
}
let aCalc = new AtomCalc
let adChecker = new AtomDataChecker
let nsChecker = new NucleusStatusChecker
