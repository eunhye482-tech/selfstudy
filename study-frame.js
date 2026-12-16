if (window.parent !== window) {
  const recordInput = () => window.parent.postMessage('midterm-study-input', location.origin);
  for (const action of ['pointerdown', 'keydown', 'scroll']) addEventListener(action, recordInput, { passive: true });
}
