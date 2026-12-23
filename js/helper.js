const box = document.querySelector('.helper-box');
const pipFullTutor = document.querySelector('#pip-tutor');
const piphelper = document.querySelector('#pip-helper');

if (box) {
  // Временно отключаем transition, чтобы сразу стать невидимым без анимации
  box.style.transition = 'none';
  box.classList.add('is-hidden');

  // Принудительно применяем стиль и возвращаем плавный transition
  box.getBoundingClientRect();
  box.style.transition = '';
}

function showHelper() {
  box?.classList.remove('is-hidden');
}

function hideHelper() {
  box?.classList.add('is-hidden');
}

// if(pipFullTutor){

// }

// piphelper.addEventListener('click')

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
    hideHelper();
  }
  else if (event.code === 'Slash') {
    showHelper();
  }
});

// document.addEventListener('keydown', (e) => {
//   console.log({ key: e.key, code: e.code });
// });

