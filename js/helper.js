const justLoggedIn =sessionStorage.getItem("chemistryBakery.justLoggedIn") === "true";

class PipInterface{
  #pipText
  #box

  constructor(){
    this.#pipText = document.getElementById("pip-text")
    this.#box = document.querySelector('.helper-box');
    this.#box.style.transition = 'none';
    this.#box.classList.add('is-hidden');

    this.#box.getBoundingClientRect();
    this.#box.style.transition = '';
  }
  changeText(text){
    this.#pipText.textContent = text
  }

  show() {
    this.#box?.classList.remove('is-hidden');
  }

  hide() {
    this.#box?.classList.add('is-hidden');
  }
}



class PipDialogueController {
  active
  #dialog
  #curLine
  #interface

  constructor(interf) {
    this.active = false
    // this.#openDialogues(name);
    this.#curLine = 0;
    this.#interface = interf;
    // this.start()
  }



  #openDialogues(name){
    return fetch(`/js/dialods/pipDialogues.json`)
    .then(d => d.json())
    .then(dialog => {
      this.#dialog = dialog[name]
      console.log("PipDialogueController: ",this.#dialog)
      return this.#dialog
    });
  }

  async start(dTitle) {
    this.#interface.changeText("")
    this.active = true
    await this.#openDialogues(dTitle);
    this.#curLine = 0;
    this.#interface.changeText(this.#dialog[0])
  }

  nextLine() {
    this.#curLine++
    if(this.#dialog.length-1 == this.#curLine){
      console.log("PipDialogueController: dialog ended")
      this.finish()
    }
    this.#interface.changeText(this.#dialog[this.#curLine])
  }

  finish() {
    this.active = false;
  }
}


class PipTrigger{
  #curDialog
  #interf
  #currentFile

  constructor(){
    this.#interf = new PipInterface()
    this.#curDialog = new PipDialogueController(this.#interf)
    this.#currentFile = window.location.pathname.split('/').pop().replace(/\.html$/i, '') || 'home';
  }

  tutor(){
    this.#interf.show()
    this.#curDialog.start('tutorial')
  }
  help(){
    this.#interf.show()
    this.#curDialog.start(this.#currentFile)
  }
  welcome(){
    this.#interf.show()
    this.#curDialog.start('welcome')
  }



  stop(){
    if(this.#curDialog){
      this.#interf.hide()
      this.#curDialog.finish()
    }
  }
  next(){
    if(this.#curDialog.active){
      this.#curDialog.nextLine()
    }
    else{
      this.#interf.hide()
    }
  }
}

const pt = new PipTrigger()

const pipFullTutor = document.querySelector('#pip-tutor');
const piphelper = document.querySelector('#pip-helper');

if (justLoggedIn) {
  sessionStorage.removeItem("chemistryBakery.justLoggedIn");
  pt.welcome();
}

// function showHelper() {
//   box?.classList.remove('is-hidden');
// }

// function hideHelper() {
//   box?.classList.add('is-hidden');
  
// }

if(pipFullTutor){
  pipFullTutor.addEventListener('click', ()=>{
    pt.tutor()
  })
}

piphelper.addEventListener('click', ()=>{
  pt.help()
})

document.addEventListener('keydown', (event) => {
  // Игнорируем нажатия, если пользователь печатает в поле ввода или текстовом блоке
  const target = event.target;
  const isTyping =
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

  if (isTyping) return;

  // Игнорируем горячие клавиши с модификаторами (например, Ctrl+E / Cmd+E)
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.code === 'Enter') {
    // pt.hide()
    pt.next()
  }
  else if (event.code === 'Slash') {
    pt.help()
  }
});

// document.addEventListener('keydown', (e) => {
//   console.log({ key: e.key, code: e.code });
// });

