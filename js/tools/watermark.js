window.addEventListener('tool-init', (e) => {
  if (e.detail.toolId !== 'watermark') return;

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const settings = document.getElementById('tool-settings');
  const processBtn = document.getElementById('process-btn');
  const watermarkText = document.getElementById('wm-text');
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
    const text = watermarkText.value.trim();
    if (!currentFile || !text) {
      alert('Please select a file and enter watermark text.');
      return;
    }

    processBtn.disabled = true;
    progressBar.style.display = 'block';
    progressFill.style.width = '20%';

    try {
      const { PDFDocument, rgb, degrees, StandardFonts } = PDFLib;
      const bytes = await currentFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      pages.forEach((page) => {
        const { width, height } = page.getSize();
        
        // Draw diagonal watermark
        page.drawText(text, {
          x: width / 4,
          y: height / 2,
          size: 50,
          font: helveticaFont,
          color: rgb(0.5, 0.5, 0.5),
          opacity: 0.3,
          rotate: degrees(45),
        });
      });

      progressFill.style.width = '70%';

      const wmBytes = await pdfDoc.save();
      const blob = new Blob([wmBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `watermarked_${currentFile.name}`;
      link.click();

      progressFill.style.width = '100%';
      setTimeout(() => {
        progressBar.style.display = 'none';
        processBtn.disabled = false;
      }, 1000);

    } catch (err) {
      console.error(err);
      alert('Error adding watermark: ' + err.message);
      processBtn.disabled = false;
    }
  };
});
