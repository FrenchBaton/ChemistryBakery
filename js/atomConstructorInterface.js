class AtomConstructorInterface{
    #addProtonBut
    #addNeutronBut
    #addElectronBut
    #buildNucleusBut
    #resultBut
    #acg
    #ac

    #testLogs 


    constructor(acg,ac){
        this.#addProtonBut = document.getElementById('add-proton')
        this.#addNeutronBut = document.getElementById('add-neutron')
        this.#addElectronBut = document.getElementById('add-electron')
        this.#buildNucleusBut = document.getElementById('build-nucleus')
        this.#resultBut = document.getElementById('result')
        this.#acg = acg
        this.#ac = ac

        this.#testLogs = document.getElementById('test-logs')  // -------tmp

        this.#addEvents()
        this.#buttonUpdate(this.#ac.isNucleusReady())
        this.#acg.setNucleusStatus(this.#ac.isNucleusReady())
    }

    #buttonUpdate(status){
        this.#addProtonBut.disabled = status
        this.#addNeutronBut.disabled = status
        this.#addElectronBut.disabled = !status
    }

    #addEvents(){
        this.#addNeutronBut.addEventListener('click', ()=> this.#addNeutron())
        this.#addElectronBut.addEventListener('click', ()=> this.#addElectron())
        this.#addProtonBut.addEventListener('click', ()=> this.#addProton())
        this.#buildNucleusBut.addEventListener('click', ()=> this.#buildNucleus())
        this.#resultBut.addEventListener('click', ()=> this.#showResult())

        this.#testLogs.addEventListener('click', ()=> this.#showLogs()) // -------tmp
    }

    #addNeutron(){
        this.#acg.addNeutron()
        this.#ac.addNeutron()
    }
    #addElectron(){
        this.#acg.addElectron()
        this.#ac.addElectron()
    }
    #addProton(){
        this.#acg.addProton()
        this.#ac.addProton()
    }
    #buildNucleus(){
        this.#ac.endNucleus()
        this.#buttonUpdate(this.#ac.isNucleusReady())
        this.#acg.setNucleusStatus(this.#ac.isNucleusReady())
    }
    #showLogs(){
        this.#ac.showConsole()
    }
    async #showResult(){
        let isotope = await this.#ac.getResult();
        console.log(this.#ac.getAtomData())
        this.#acg.showInfo(this.#ac.getInPNE())
        this.#acg.showResult(isotope)
    }
}

let aci = new AtomConstructorInterface(acg, ac)