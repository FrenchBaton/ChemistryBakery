class Nucleus{
    #protons
    #neutrons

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
        this.#max = this.#calcEnergyLevelMax(num)
        console.log("EnergyLevel: new lvl, max electrons: "+ this.#max)
    }

    #calcEnergyLevelMax(num) {
        return (Math.pow(2,num) * 2)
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
    #atomic_number
    #neutrons
    #group_number

    constructor(nucleus, energyLevels){
        this.#atomic_number = nucleus.protons
        this.#neutrons = nucleus.neutrons
    }
}

class AtomCreator{
    #nucleus
    #nucleusStatus
    #energyLevels

    constructor(){
        this.#energyLevels = []
        this.#nucleusStatus = false
        this.#nucleus = new Nucleus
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

    endNucleus(){
        this.#nucleusStatus = true
    }
    isNucleusReady(){
        return this.#nucleusStatus
    }

    getAtomData(){
        return new AtomData(this.#nucleus,this.#energyLevels)
    }

    showConsole(){
        console.log("AtomCreator: energyLevels: ",this.#energyLevels)
        console.log("AtomCreator: nucleus: ",this.#nucleus)
        console.log("AtomCreator: status: ",this.isNucleusReady())
    }
}

let ac = new AtomCreator()
