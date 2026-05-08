window.addEventListener('tool-init', (e) => {
  if (e.detail.toolId !== 'compress') return;

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const settings = document.getElementById('tool-settings');
  const processBtn = document.getElementById('process-btn');
  const sizeInfo = document.getElementById('size-info');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');

  let currentFile = null;

  dropZone.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      currentFile = file;
      dropZone.innerHTML = `<p>Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</p>`;
      settings.style.display = 'block';
      sizeInfo.innerHTML = `Original Size: <strong>${(file.size / 1024).toFixed(1)} KB</strong>`;
    }
  };

  processBtn.onclick = async () => {
    if (!currentFile) return;

    processBtn.disabled = true;
    progressBar.style.display = 'block';
    progressFill.style.width = '40%';

    try {
      const { PDFDocument } = PDFLib;
      const bytes = await currentFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      
      // Basic optimization: re-saving often removes metadata bloat
      const compressedBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        updateFieldAppearances: false
      });

      progressFill.style.width = '80%';

      const blob = new Blob([compressedBytes], { type: 'application/pdf' });
      const newSize = blob.size;
      const savings = (((currentFile.size - newSize) / currentFile.size) * 100).toFixed(1);

      sizeInfo.innerHTML += `<br>New Size: <strong>${(newSize / 1024).toFixed(1)} KB</strong> (Saved ${savings}%)`;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `compressed_${currentFile.name}`;
      link.click();

      progressFill.style.width = '100%';
      setTimeout(() => {
        progressBar.style.display = 'none';
        processBtn.disabled = false;
      }, 2000);

    } catch (err) {
      console.error(err);
      alert('Error compressing PDF: ' + err.message);
      processBtn.disabled = false;
    }
  };
});
