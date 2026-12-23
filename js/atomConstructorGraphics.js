
class AtomConstructorGraphics{
    #elTempl
    #neTempl
    #prTempl
    #nucleusBox
    #electronsBox
    #infoBox
    // #nucleusStatus

    #infoBoxResult


    constructor(){
        // this.#elTempl = document.getElementById('electron-template')
        // this.#neTempl = document.getElementById('neutron-template')
        // this.#prTempl = document.getElementById('proton-template')

        // this.#nucleusBox = document.getElementById('nucleus-box')
        // this.#electronsBox = document.getElementById('electrons-box')

        this.#infoBox = document.querySelector('.particle-panel')
        // this.#nucleusStatus = document.getElementById('stat-stability')
        
        // this.#infoBoxResult = document.getElementById('info-box-result')
    }

    // #addElement(el_value){
    //     let div = undefined
    //     let el
    //     switch (el_value) {
    //         case 'e':
    //             el = this.#elTempl.content.cloneNode('true');
    //             div = this.#electronsBox
    //             break;
    //         case 'p':
    //             el = this.#prTempl.content.cloneNode('true');
    //             div = this.#nucleusBox
    //             break;
    //         case 'n':
    //             el = this.#neTempl.content.cloneNode('true');
    //             div = this.#nucleusBox
    //             break;
    //         default:
    //             console.log("AtomConstructorGraphics: addElement error value")
    //             return;
    //     }
    //     if(div == undefined){return;}

    //     div.append(el)
    // }

    showInfo({p, n, e}){
        this.#infoBox.querySelector('#neutron-count').textContent = n
        this.#infoBox.querySelector('#proton-count').textContent = p
        this.#infoBox.querySelector('#electron-count').textContent = e
    }

    showNucleus(symb, stabl,name){
        document.querySelector('#overlay-symbol').textContent = symb
        // document.querySelector('#overlay-name').textContent = name
        // document.querySelector('#overlay-status').textContent = stabl
    }

    showResult(isotope){
        // if(!this.#infoBoxResult){
        //     console.log("AtomConstructorGraphics: infoBoxResult not found")
        // }
        if (!isotope) {
            // this.#infoBoxResult.querySelector('#stable').textContent = "Не найдено";
            // this.#infoBoxResult.querySelector('#name').textContent = "Не найдено";
            document.querySelector('#overlay-symbol').textContent = "Не найдено";
            document.querySelector('#overlay-name').textContent = "Не найдено";
            return;
        }
        // console.log("showResult",isotope)
        // console.log("showResult",isotope.stable)
        // console.log("showResult",isotope.id)
        // this.#infoBoxResult.querySelector('#stable').textContent = isotope.stable
        // this.#infoBoxResult.querySelector('#name').textContent = isotope.id
        document.querySelector('#overlay-symbol').textContent = isotope.element;
        document.querySelector('#overlay-name').textContent = isotope.id;
        document.querySelector('#overlay-name').textContent = isotope.stable;
    
    }

    setNucleusStatus(status){
        document.getElementById('stat-stability').textContent = (status)?("TRUE"):("FALSE")
        // this.#nucleusStatus.textContent = (status)?("TRUE"):("FALSE")
    }

    // addElectron(){
    //     this.#addElement('e')
    //     console.log("AtomConstructorGraphics: added electron")
    // }
    // addProton(){
    //     this.#addElement('p')
    //     console.log("AtomConstructorGraphics: added proton")
    // }
    // addNeutron(){
    //     this.#addElement('n')
    //     console.log("AtomConstructorGraphics: added neutron")
    // }
}

