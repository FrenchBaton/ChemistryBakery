
class AtomConstructorGraphics{
    #elTempl
    #neTempl
    #prTempl
    #nucleusBox
    #electronsBox
    #infoBox
    #nucleusStatus

    #infoBoxResult


    constructor(){
        this.#elTempl = document.getElementById('electron-template')
        this.#neTempl = document.getElementById('neutron-template')
        this.#prTempl = document.getElementById('proton-template')

        this.#nucleusBox = document.getElementById('nucleus-box')
        this.#electronsBox = document.getElementById('electrons-box')

        this.#infoBox = document.getElementById('info-box')
        this.#nucleusStatus = document.getElementById('nucleus-status')
        
        this.#infoBoxResult = document.getElementById('info-box-result')
    }

    #addElement(el_value){
        let div = undefined
        let el
        switch (el_value) {
            case 'e':
                el = this.#elTempl.content.cloneNode('true');
                div = this.#electronsBox
                break;
            case 'p':
                el = this.#prTempl.content.cloneNode('true');
                div = this.#nucleusBox
                break;
            case 'n':
                el = this.#neTempl.content.cloneNode('true');
                div = this.#nucleusBox
                break;
            default:
                console.log("AtomConstructorGraphics: addElement error value")
                return;
        }
        if(div == undefined){return;}

        div.append(el)
    }

    showInfo({p, n, e}){
        this.#infoBox.querySelector('#p-num').textContent = p
        this.#infoBox.querySelector('#n-num').textContent = n
        this.#infoBox.querySelector('#e-num').textContent = e
    }

    showResult(isotope){
        if (!isotope) {
            this.#infoBoxResult.querySelector('#stable').textContent = "Не найдено";
            this.#infoBoxResult.querySelector('#name').textContent = "Не найдено";
            return;
        }
        // console.log("showResult",isotope)
        // console.log("showResult",isotope.stable)
        // console.log("showResult",isotope.id)
        this.#infoBoxResult.querySelector('#stable').textContent = isotope.stable
        this.#infoBoxResult.querySelector('#name').textContent = isotope.id
    }

    setNucleusStatus(status){
        this.#nucleusStatus.textContent = (status)?("TRUE"):("FALSE")
    }

    addElectron(){
        this.#addElement('e')
        console.log("AtomConstructorGraphics: added electron")
    }
    addProton(){
        this.#addElement('p')
        console.log("AtomConstructorGraphics: added proton")
    }
    addNeutron(){
        this.#addElement('n')
        console.log("AtomConstructorGraphics: added neutron")
    }
}

let acg = new AtomConstructorGraphics
