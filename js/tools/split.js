window.addEventListener('tool-init', (e) => {
  if (e.detail.toolId !== 'split') return;

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const settings = document.getElementById('tool-settings');
  const processBtn = document.getElementById('process-btn');
  const pageRangeInput = document.getElementById('page-range');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');

  let currentFile = null;

  dropZone.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      currentFile = file;
      dropZone.innerHTML = `<p>Selected: ${file.name}</p>`;
      settings.style.display = 'block';
    }
  };

  processBtn.onclick = async () => {
    if (!currentFile) return;
    const rangeStr = pageRangeInput.value.trim();
    if (!rangeStr) {
      alert('Please enter a page range (e.g. 1-3, 5)');
      return;
    }

    processBtn.disabled = true;
    progressBar.style.display = 'block';
    progressFill.style.width = '30%';

    try {
      const { PDFDocument } = PDFLib;
      const bytes = await currentFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(bytes);
      const totalPages = srcDoc.getPageCount();

      // Parse range: "1-3, 5" -> [0, 1, 2, 4]
      const ranges = rangeStr.split(',').map(r => r.trim());
      const pagesToExtract = [];

      ranges.forEach(range => {
        if (range.includes('-')) {
          const [start, end] = range.split('-').map(n => parseInt(n));
          for (let i = start; i <= end; i++) {
            if (i > 0 && i <= totalPages) pagesToExtract.push(i - 1);
          }
        } else {
          const p = parseInt(range);
          if (p > 0 && p <= totalPages) pagesToExtract.push(p - 1);
        }
      });

      if (pagesToExtract.length === 0) throw new Error('No valid pages found in range.');

      progressFill.style.width = '60%';

      const splitDoc = await PDFDocument.create();
      const copiedPages = await splitDoc.copyPages(srcDoc, pagesToExtract);
      copiedPages.forEach(page => splitDoc.addPage(page));

      const splitBytes = await splitDoc.save();
      const blob = new Blob([splitBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `split_${currentFile.name}`;
      link.click();

      progressFill.style.width = '100%';
      setTimeout(() => {
        progressBar.style.display = 'none';
        processBtn.disabled = false;
      }, 1000);

    } catch (err) {
      console.error(err);
      alert('Error splitting PDF: ' + err.message);
      processBtn.disabled = false;
    }
  };
});
