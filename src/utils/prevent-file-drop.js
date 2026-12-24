// Browsers open a file that is dropped next to a dropzone, which replaces the whole page.
// Only files are handled, so that text can still be dragged into the text fields.
function preventFileDrop(evt) {
  if (evt.dataTransfer && Array.from(evt.dataTransfer.types).includes('Files')) {
    evt.preventDefault();
  }
}

export default function installFileDropGuard(target = window) {
  target.addEventListener('dragover', preventFileDrop);
  target.addEventListener('drop', preventFileDrop);
}
