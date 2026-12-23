
let aCalc = new AtomCalc
let adChecker = new AtomDataChecker
let nsChecker = new NucleusStatusChecker

export let atomReact = new AtomReact;
// window.stabilizeNucleus = stabilizeNucleus;

let acg = new AtomConstructorGraphics
let ac = new AtomCreator(atomReact)
// window.ac = ac;


export let aci = new AtomConstructorInterface(acg, ac)
