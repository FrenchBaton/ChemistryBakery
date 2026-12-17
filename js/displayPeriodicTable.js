const periodicTableBox = document.getElementById("periodic-table-box")

dm.ready.then(() => {
  const tm = new TableManager
  tm.uploadCells(dm.getVisualAll())
  tm.renderCells(dm.getAtomInfoAll())
});

window.addEventListener('storage', (e) =>{
  if(e.key == atomsInf){
    tm.renderCells(dm.getAtomInfoAll())
  }
});