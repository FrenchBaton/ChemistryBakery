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
  #atoms: [from_api]
  #atomsInf: [AtomInfo]
  constructor(){

  }

  open(){

  }
  save(){

  }
  add(AtomInfo){

  }
  getVisualAll(){
    return [RawVisualCell]
  }
  getAtomData(atomic_number){
    return RawAtomData
    return this.#atomsInf.find(item => item.atomic_number == atomic_number)

  }
  getAtomInfo(atomic_number){
    return this.#atomsInf.find(item => item.atomic_number == atomic_number)
  }
  getAtomInfoAll(){
    return this.#atomsInf
  }

}

fetch('https://api.periodictableofelements.org/elements/')
  .then(r => r.json())
  .then(data => {
    console.log(data)
    localStorage.setItem('data', data)
});


