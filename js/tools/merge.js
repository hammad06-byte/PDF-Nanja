window.addEventListener('tool-init', (e) => {
  if (e.detail.toolId !== 'merge') return;

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const fileList = document.getElementById('file-list');
  const processBtn = document.getElementById('process-btn');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');

  let files = [];

  dropZone.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    addFiles(Array.from(e.target.files));
  };

  dropZone.ondragover = (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  };

  dropZone.ondragleave = () => {
    dropZone.classList.remove('dragover');
  };

  dropZone.ondrop = (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    addFiles(Array.from(e.dataTransfer.files));
  };

  function addFiles(newFiles) {
    const pdfs = newFiles.filter(f => f.type === 'application/pdf');
    files = [...files, ...pdfs];
    renderFileList();
    processBtn.disabled = files.length < 2;
  }

  function renderFileList() {
    fileList.innerHTML = files.map((f, i) => `
      <div class="file-item">
        <span>${f.name}</span>
        <button onclick="removeFile(${i})" style="background:none; border:none; cursor:pointer">❌</button>
      </div>
    `).join('');
  }

  window.removeFile = (index) => {
    files.splice(index, 1);
    renderFileList();
    processBtn.disabled = files.length < 2;
  };

  processBtn.onclick = async () => {
    processBtn.disabled = true;
    progressBar.style.display = 'block';
    progressFill.style.width = '20%';

    try {
      const { PDFDocument } = PDFLib;
      const mergedPdf = await PDFDocument.create();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const bytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
        
        const progress = 20 + ((i + 1) / files.length) * 60;
        progressFill.style.width = `${progress}%`;
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'merged_pdf_ninja.pdf';
      link.click();

      progressFill.style.width = '100%';
      setTimeout(() => {
        progressBar.style.display = 'none';
        processBtn.disabled = false;
      }, 1000);

    } catch (err) {
      console.error(err);
      alert('Error merging PDFs: ' + err.message);
      processBtn.disabled = false;
    }
  };
});
