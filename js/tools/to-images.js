window.addEventListener('tool-init', async (e) => {
  if (e.detail.toolId !== 'to-images') return;

  // Initialize PDF.js Worker
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const processBtn = document.getElementById('process-btn');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');

  let currentFile = null;

  dropZone.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      currentFile = file;
      dropZone.innerHTML = `<p>Selected: ${file.name}</p>`;
      processBtn.style.display = 'block';
    }
  };

  processBtn.onclick = async () => {
    if (!currentFile) return;

    processBtn.disabled = true;
    progressBar.style.display = 'block';
    progressFill.style.width = '10%';

    try {
      const arrayBuffer = await currentFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const zip = new JSZip();
      
      const totalPages = pdf.numPages;

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); // High quality
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport: viewport }).promise;
        
        const imageData = canvas.toDataURL('image/png').split(',')[1];
        zip.file(`page-${i}.png`, imageData, { base64: true });

        const progress = 10 + (i / totalPages) * 80;
        progressFill.style.width = `${progress}%`;
      }

      progressFill.style.width = '95%';
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `images_${currentFile.name.replace('.pdf', '')}.zip`;
      link.click();

      progressFill.style.width = '100%';
      setTimeout(() => {
        progressBar.style.display = 'none';
        processBtn.disabled = false;
      }, 1000);

    } catch (err) {
      console.error(err);
      alert('Error converting PDF to images: ' + err.message);
      processBtn.disabled = false;
    }
  };
});
