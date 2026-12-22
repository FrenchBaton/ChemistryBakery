
let aCalc = new AtomCalc
let adChecker = new AtomDataChecker
let nsChecker = new NucleusStatusChecker

export let stabilizeNucleus = 1;
// window.stabilizeNucleus = stabilizeNucleus;

let acg = new AtomConstructorGraphics
let ac = new AtomCreator()
// window.ac = ac;


export let aci = new AtomConstructorInterface(acg, ac)
