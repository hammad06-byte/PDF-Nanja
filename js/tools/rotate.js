window.addEventListener('tool-init', (e) => {
  if (e.detail.toolId !== 'rotate') return;

  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const processBtn = document.getElementById('process-btn');
  const previewGrid = document.getElementById('preview-grid');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');

  let currentFile = null;
  let pageRotations = []; // Array of { index, rotation }

  dropZone.onclick = () => fileInput.click();

  fileInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      currentFile = file;
      dropZone.style.display = 'none';
      processBtn.style.display = 'block';
      await generateThumbnails(file);
    }
  };

  async function generateThumbnails(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    previewGrid.innerHTML = '';
    pageRotations = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 0.3 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport: viewport }).promise;

      const container = document.createElement('div');
      container.className = 'thumb-container';
      container.style.cssText = 'position:relative; cursor:pointer; border:2px solid var(--border); border-radius:8px; overflow:hidden; transition:var(--transition)';
      
      const img = document.createElement('img');
      img.src = canvas.toDataURL();
      img.style.display = 'block';
      img.style.width = '100%';
      img.style.transition = 'transform 0.3s ease';
      
      container.appendChild(img);
      
      const rotBadge = document.createElement('div');
      rotBadge.innerHTML = '🔄';
      rotBadge.style.cssText = 'position:absolute; bottom:5px; right:5px; background:var(--primary); color:white; border-radius:50%; width:24px; height:24px; display:flex; align-items:center; justify-content:center; font-size:12px';
      container.appendChild(rotBadge);

      let currentRotation = 0;
      pageRotations.push(0);

      container.onclick = () => {
        currentRotation = (currentRotation + 90) % 360;
        img.style.transform = `rotate(${currentRotation}deg)`;
        pageRotations[i-1] = currentRotation;
      };

      previewGrid.appendChild(container);
    }
    
    previewGrid.style.cssText = 'display:grid; grid-template-columns:repeat(auto-fill, minmax(120px, 1fr)); gap:16px; margin-top:20px; max-height:400px; overflow-y:auto; padding:10px';
  }

  processBtn.onclick = async () => {
    if (!currentFile) return;
    processBtn.disabled = true;
    progressBar.style.display = 'block';

    try {
      const { PDFDocument, degrees } = PDFLib;
      const bytes = await currentFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      const pages = pdfDoc.getPages();

      pages.forEach((page, index) => {
        const rotation = pageRotations[index] || 0;
        if (rotation !== 0) {
          const current = page.getRotation().angle;
          page.setRotation(degrees(current + rotation));
        }
      });

      const rotatedBytes = await pdfDoc.save();
      const blob = new Blob([rotatedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `rotated_${currentFile.name}`;
      link.click();

      progressFill.style.width = '100%';
      setTimeout(() => {
        progressBar.style.display = 'none';
        processBtn.disabled = false;
      }, 1000);

    } catch (err) {
      console.error(err);
      alert('Error rotating PDF: ' + err.message);
      processBtn.disabled = false;
    }
  };
});
