class AtomConstructorInterface{
    #addProtonBut
    #addNeutronBut
    #addElectronBut
    #buildNucleusBut
    #saveAtomBut
    #resultBut
    #acg
    #ac

    #testLogs 


    constructor(acg,ac){
        // const item = document.querySelector('.particle-item');

        this.#addProtonBut = document.querySelector('[data-particle="proton"]')
        this.#addNeutronBut = document.querySelector('[data-particle="neutron"]')
        this.#addElectronBut = document.querySelector('[data-particle="electron"]')
        this.#buildNucleusBut = document.getElementById('try-build-nucleus-btn')
        this.#saveAtomBut = document.getElementById('save-atom-btn')
        this.#resultBut = document.getElementById('result')
        this.#acg = acg
        this.#ac = ac

        this.#testLogs = document.getElementById('test-logs')  // -------tmp

        this.#addEvents()
        this.#buttonUpdate(this.#ac.isNucleusReady())
        this.#acg.setNucleusStatus(this.#ac.isNucleusReady())
    }

    #buttonUpdate(status){
        if(status === true){
            this.#addProtonBut.draggable = false
            this.#addNeutronBut.draggable = false
            this.#addElectronBut.draggable = true
            this.#addProtonBut.classList.add('disable')
            this.#addNeutronBut.classList.add('disable')
            this.#addElectronBut.classList.remove('disable');
        }
        else{
            this.#addProtonBut.draggable = true
            this.#addNeutronBut.draggable = true
            this.#addElectronBut.draggable = false
            this.#addProtonBut.classList.remove('disable')
            this.#addNeutronBut.classList.remove('disable')
            this.#addElectronBut.classList.add('disable')
        }
        
    }

    #addEvents(){
        // this.#addNeutronBut.addEventListener('click', ()=> this.#addNeutron())
        // this.#addElectronBut.addEventListener('click', ()=> this.#addElectron())
        // this.#addProtonBut.addEventListener('click', ()=> this.#addProton())
        this.#buildNucleusBut.addEventListener('click', ()=> this.#buildNucleus())
        this.#saveAtomBut.addEventListener('click', ()=> this.#unlockAtom())
        // this.#resultBut.addEventListener('click', ()=> this.#showResult())

        // this.#testLogs.addEventListener('click', ()=> this.#showLogs()) // -------tmp
    }

    addElement(el){
        switch (el) {
            case 'e':
                this.#addElectron()
                break;
            case 'n':
                    this.#addNeutron()
                    break;
            case 'p':
                    this.#addProton()
                    break;
            default:
                console.log("ERR AtomConstructorInterface: tried to add incorrect el")
                break;
        }
    }

    getEnergyLevels(){
        return this.#ac.getEnergyLevels();
    }

    #addNeutron(){
        // this.#acg.addNeutron()
        this.#ac.addNeutron()
        this.#acg.showInfo(this.#ac.getInPNE())
    }
    #addElectron(){
        // this.#acg.addElectron()
        this.#ac.addElectron()
        this.#acg.showInfo(this.#ac.getInPNE())
    }
    #addProton(){
        // this.#acg.addProton()
        this.#ac.addProton()
        this.#acg.showInfo(this.#ac.getInPNE())
    }
    #buildNucleus(){
        this.#ac.endNucleus()
        this.#buttonUpdate(this.#ac.isNucleusReady())
        this.#acg.setNucleusStatus(this.#ac.isNucleusReady())
        this.#acg.showNucleus(this.#ac.getAtomVis().symbol, this.#ac.isNucleusReady(), this.#ac.getAtomVis().atomic_number)
    }
    #showLogs(){
        this.#ac.showConsole()
    }
    async #unlockAtom(){
        let isotope = await this.#ac.getResult();
        pm.unlockAtom(isotope.protons)
        // this.#ac.showConsole()
    }
    async #showResult(){
        let isotope = await this.#ac.getResult();
        console.log(this.#ac.getAtomData())
        this.#acg.showInfo(this.#ac.getInPNE())
        this.#acg.showResult(isotope)
    }
}