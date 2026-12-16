if (window.parent !== window) {
  const recordInput = () => window.parent.postMessage('midterm-study-input', location.origin);
  for (const action of ['pointerdown', 'keydown', 'scroll']) addEventListener(action, recordInput, { passive: true });
  document.addEventListener('selectionchange', () => {
    const text = window.getSelection()?.toString().trim().replace(/\s+/g,' ');
    if (text && text.length <= 100) window.parent.postMessage({type:'midterm-word-selection',text}, location.origin);
  });
}
