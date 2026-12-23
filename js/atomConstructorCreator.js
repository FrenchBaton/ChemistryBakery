class Nucleus{
    #protons
    #neutrons

    constructor(){
        this.#protons = 0
        this.#neutrons = 0
    }

    addProton(){
        this.#protons++
    }

    addNeutron(){
        this.#neutrons++
    }

    get rezalt(){
        return {protons:this.#protons, neutrons:this.#neutrons}
    }
}

class EnergyLevel{
    #electrons
    #max
    constructor(num){
        this.#electrons = 0
        this.#max = this.#calcEnergyLevelMax(num)
        console.log(`EnergyLevel: new lvl(${num}), max electrons: ${this.#max}`)
    }

    removeElectron() {
        if (this.#electrons > 0) {
            this.#electrons--;
            return true;
        }
        return false;
    }

    get isEmpty() {
        return this.#electrons === 0;
    }

    #calcEnergyLevelMax(num) {
        return (Math.pow(num,2) * 2)
    }

    addElectron(){
        if(this.#electrons < this.#max){
            this.#electrons++
            return true
        }
        console.log("EnergyLevel: electrons >= max!! its incorrect")
        return false
    }

    get isFull(){
        return (this.#electrons == this.#max)
    }

    get electrons(){
        return this.#electrons
    }
}

class AtomData{
    atomic_number
    neutrons
    electrons
    isotope
    // #stability
    charge

    constructor(values){
        let {atomic_number,neutrons,electrons,charge,isotope} = values
        
        this.atomic_number = atomic_number
        this.neutrons = neutrons
        this.electrons = electrons
        this.charge = charge
        this.isotope = isotope
        // this.#stability = 
    }
}

class AtomReact {
    stabilizeNucleus = 0;
}

class AtomCreator{
    #nucleus
    nucleusLock
    atomReact
    #energyLevels

    constructor(stabilizeNucleus){
        this.#energyLevels = []
        this.nucleusLock = false
        this.#nucleus = new Nucleus
        if(stabilizeNucleus){
            this.atomReact = stabilizeNucleus
        }
    }

    #addEnergyLevel(){
        this.#energyLevels.push(new EnergyLevel(this.#energyLevels.length+1))
        return this.#energyLevels.at(-1)
    }

    addProton(){
        this.#nucleus.addProton()
    }

    addNeutron(){
        this.#nucleus.addNeutron()
    }

    addElectron(){
        let lvl = this.#energyLevels.at(-1) ?? this.#addEnergyLevel()
        if(lvl.isFull){
            lvl = this.#addEnergyLevel()
        }
        lvl.addElectron()
    }

    removeElectron() {
        const lvl = this.#energyLevels.at(-1);
        if (!lvl) return false;

        const removed = lvl.removeElectron();

        // Если уровень опустел — удаляем его из массива
        if (lvl.isEmpty) {
            this.#energyLevels.pop();
        }

        return removed;
    }

    getElement(){
        return dm.getAtomData(this.#nucleus.rezalt.protons)
    }

    getEnergyLevels() {
        return this.#energyLevels.map((lvl, index) => ({
            number: index + 1,
            electrons: lvl.electrons
        }));
    }

    getElectronCount() {
        return this.#energyLevels.reduce(
            (sum, lvl) => sum + lvl.electrons,
            0
        );
    }

    endNucleus(){
        this.nucleusLock = true
        this.atomReact.stabilizeNucleus = 1
    }
    isNucleusReady(){
        return this.nucleusLock
    }

    getAtomData(){
        const aCalc = new AtomCalc
        let ad = new AtomData(aCalc.calc(this.#nucleus,this.#energyLevels))
        // let adChecker = new AtomDataChecker
        // adChecker.isValid(ad)
        return ad
    }

    getAtomVis(){
        return dm.getVisual(this.#nucleus.rezalt.protons)
    }
    
    getInPNE(){
        const aCalc = new AtomCalc
        return aCalc.calcInPNE(this.#nucleus,this.#energyLevels)
    }

    async getResult(){
        const aCalc = new AtomCalc
        let ad = this.getAtomData()
        let res = await aCalc.calcIsotope(ad)
        console.log(res)
        return res
    }

    showConsole(){
        console.log("AtomCreator: energyLevels: ",this.#energyLevels)
        console.log("AtomCreator: nucleus: ",this.#nucleus)
        console.log("AtomCreator: status: ",this.isNucleusReady())
    }
}
