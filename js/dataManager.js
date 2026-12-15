class RawCreator{
  getRawAtomData(atom){
    let {period, atomic_mass, atomic_number} = atom
    return {period:period, atomic_mass:atomic_mass, atomic_number:atomic_number}
  }

  getRawVisualCell(atom){
    let {category_color, symbol, grid_row, grid_column, atomic_number} = atom
    return {category_color:category_color, symbol:symbol, grid_row:grid_row, grid_column:grid_column, atomic_number:atomic_number}
  }
}


class DataManager{
  #rawCreator = new RawCreator;
  #atoms
  #atomsInf

  constructor() {
    this.ready = this.open();
  }

  #getFromApiAll(){
    return fetch('https://api.periodictableofelements.org/elements/')
      .then(r => r.json())
      .then(data => {
        console.log(data)
        this.#atoms = data
    });
  }
  #fillAtomInfo(){
    this.#atomsInf = []
    this.#atoms.forEach(atom => {
      this.#atomsInf.push({atomic_number:(atom.atomic_number), status:false})
    });
  }

  async open(){
    console.log("open")
    this.#atoms = JSON.parse(localStorage.getItem('atoms'))
    this.#atomsInf = JSON.parse(localStorage.getItem('atomsInf'))
    
    if ((this.#atoms == undefined)/*||((this.#atomsInf == undefined))*/) {
      console.log("#getFromApiAll")
      
      await this.#getFromApiAll()
      this.#fillAtomInfo()
      this.save()
    }
    console.log("all is nice")
    console.log("cur data:", this.#atoms)
  }
  
  save(){
    localStorage.setItem('atoms', JSON.stringify(this.#atoms))
    localStorage.setItem('atomsInf', JSON.stringify(this.#atomsInf))
  }
  showConsole(){
    console.log("cur atoms in DataManager:",this.#atoms)
  }
  
  getVisualAll(){
    let allVisData = []
    this.#atoms.forEach(atom => {
      allVisData.push(this.#rawCreator.getRawAtomData(atom))
    });
    return allVisData
  }
  getAtomData(atomic_number){
    let atom = this.#atomsInf.find(item => item.atomic_number == atomic_number)
    return this.#rawCreator.getRawAtomData(atom)
  }
  getAtomInfo(atomic_number){
    return this.#atomsInf.find(item => item.atomic_number == atomic_number)
  }
  getAtomInfoAll(){
    return this.#atomsInf
  }

}


const dm = new DataManager

dm.ready.then(() => {
  dm.showConsole()
});


