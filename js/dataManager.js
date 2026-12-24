class RawCreator{
  getRawAtomData(atom){
    let {period, atomic_mass, atomic_number, name, category} = atom
    return {period:period, atomic_mass:atomic_mass, atomic_number:atomic_number, name:name, category:category}
  }

  getRawVisualCell(atom){
    let {category_color, symbol, grid_row, grid_column, atomic_number} = atom
    // console.log(atom)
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
        //console.log(data)
        this.#atoms = data
    });
  }
  #fillAtomInfo(){
    this.#atomsInf = dataService.getAtomicInfo()
    // this.#atoms.forEach(atom => {
    //   this.#atomsInf.push({atomic_number:(atom.atomic_number), status:false})
    // });
  }

  async open(){
    console.log("DataManager: open")
    this.#atoms = JSON.parse(localStorage.getItem('atoms'))
    this.#fillAtomInfo()
    // this.#atomsInf = JSON.parse(localStorage.getItem('atomsInf'))
    
    if ((this.#atoms == undefined)/*||((this.#atomsInf == undefined))*/) {
      console.log("DataManager: getFromApi")
      
      await this.#getFromApiAll()
      // this.#fillAtomInfo()
      this.save()
    }
    console.log("DataManager: all datas here")
  }
  
  save(){
    localStorage.setItem('atoms', JSON.stringify(this.#atoms))
    // localStorage.setItem('atomsInf', JSON.stringify(this.#atomsInf))
  }
  showConsole(){
    console.log("DataManager:",this.#atoms)
  }
  setTStatusInfo(atomic_number){
    let upd = this.#atomsInf.findIndex(inf => inf.atomic_number === atomic_number)
    // console.log(atomic_number)
    // console.log(upd)
    this.#atomsInf[upd].status = true
    // dataService.setAtomicStatus(upd, true)
    dataService.setAtomicStatusAll(this.#atomsInf)
    this.save()
    console.log("DataManager: update status info:",this.#atomsInf[upd])
  }
  getVisualAll(){
    let allVisData = []
    this.#atoms.forEach(atom => {
      allVisData.push(this.#rawCreator.getRawVisualCell(atom))
    });
    return allVisData
  }
  getVisual(atomic_number){
    let atom = this.#atoms.find(item => item.atomic_number == atomic_number)
    return this.#rawCreator.getRawVisualCell(atom)
  }
  getAtomData(atomic_number){
    let atom = this.#atoms.find(item => item.atomic_number == atomic_number)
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


