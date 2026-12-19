// Small message at the top of the screen that disappears by itself.
export function createToast(element, duration = 3500) {
  let timer = null;
  return function showToast(text) {
    element.textContent = text;
    element.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      element.hidden = true;
    }, duration);
  };
}
