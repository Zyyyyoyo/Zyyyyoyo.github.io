// Without scripting, all sections are readable and the links are ordinary anchors.
const navigation = document.querySelector('.sections');
const tabs = [...navigation.querySelectorAll('a')];
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

navigation.setAttribute('role', 'tablist');
tabs.forEach((tab, i) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[i].id);
  panels[i].setAttribute('role', 'tabpanel');
});

function showTab(tab) {
  tabs.forEach((element, i) => {
    const selected = element === tab;
    element.tabIndex = selected ? 0 : -1;
    element.setAttribute('aria-selected', String(selected));
    panels[i].hidden = !selected;
  });
}

function loadSection() {
  showTab(tabs.find(tab => tab.hash === location.hash) || tabs[0]);
}

function selectTab(tab) {
  showTab(tab);
  if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
  tab.focus({ preventScroll: true });
  navigation.scrollIntoView({ block: 'nearest' });
}

document.querySelectorAll('main a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const tab = tabs.find(item => item.hash === link.hash);
    if (!tab || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectTab(tab);
  });
});
navigation.addEventListener('keydown', event => {
  const i = tabs.indexOf(event.target);
  const keys = {
    ArrowLeft: (i + tabs.length - 1) % tabs.length,
    ArrowRight: (i + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
    ' ': i
  };
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  selectTab(tabs[keys[event.key]]);
});
window.addEventListener('popstate', loadSection);
window.addEventListener('hashchange', loadSection);
loadSection();

// Use a native range for pointer, touch, and keyboard input.
document.querySelectorAll('.comparison input').forEach(input => {
  const frame = input.parentElement;
  function reveal() {
    frame.style.setProperty('--split', input.value + '%');
    input.setAttribute('aria-valuetext', input.value + '% original, ' + (100 - input.value) + '% prediction');
  }
  input.addEventListener('input', reveal);
  reveal();
  input.hidden = false;
  frame.classList.add('ready');
});
document.getElementById('drag-hint').hidden = false;

// The links still open the original figure if the browser lacks native dialogs.
const teaser = document.getElementById('teaser');
if (teaser?.showModal) {
  document.querySelectorAll('[data-teaser]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      teaser.showModal();
    });
  });
  teaser.addEventListener('click', event => {
    if (event.target === teaser) teaser.close();
  });
}
