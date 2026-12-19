class PSEInfoService{
    #currentAtom
    #inf

    constructor(symb){
        if(!symb){
            console.log(`PSEInfoService: problems with symbol (${symb})`)
            return
        }
        this.#currentAtom = symb
        this.ready = this.#getNuclideFromApi()
    }

    #getNuclideFromApi(){
        let symb = this.#currentAtom
        return fetch(`/js/pse/isotopes.json`)
        .then(r => r.json())
        .then(data => {
            this.#inf = data.elements[symb]
            console.log("PSEInfoService: ",this.#inf)
            return this.#inf
        });
    }

    getInfo({p,n,e}){
        let inf = this.#inf.find(el => ((el.protons == p)&&(el.neutrons == n)&&(el.electrons == e)))
        return inf
    }

    get allInfo(){
        return this.#inf
    }
}
