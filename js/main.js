document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const navLinks = document.querySelector('.nav-links');
  const menuToggle = document.createElement('button');
  menuToggle.className = 'menu-toggle';
  menuToggle.innerHTML = '☰';
  menuToggle.style.cssText = 'background:none; border:none; font-size:1.5rem; cursor:pointer; color:var(--text); display:none;';
  
  document.querySelector('.nav-actions').prepend(menuToggle);

  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    menuToggle.innerHTML = navLinks.classList.contains('active') ? '✕' : '☰';
  });

  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  const html = document.documentElement;
  
  const setTheme = (theme) => {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('pdfninja-theme', theme);
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  };

  const savedTheme = localStorage.getItem('pdfninja-theme') || 'light';
  setTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Navbar Scroll Effect
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Scroll Animations (IntersectionObserver)
  const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.classList.contains('stat-number')) {
          startCounter(entry.target);
        }
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-animate]').forEach(el => animateOnScroll.observe(el));

  // Stat Counter
  function startCounter(el) {
    const target = parseInt(el.getAttribute('data-target'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const update = () => {
      current += step;
      if (current < target) {
        el.textContent = Math.floor(current) + (el.dataset.suffix || '');
        requestAnimationFrame(update);
      } else {
        el.textContent = target + (el.dataset.suffix || '');
      }
    };
    update();
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.parentElement;
      item.classList.toggle('active');
    });
  });

  // Modal System
  const modalOverlay = document.getElementById('modal-overlay');
  const closeBtn = document.querySelector('.close-modal');
  const modalBody = document.getElementById('modal-tool-body');
  const modalTitle = document.getElementById('modal-title');

  function openModal(toolId) {
    const toolData = toolsConfig[toolId];
    if (!toolData) return;

    modalTitle.textContent = toolData.title;
    modalBody.innerHTML = toolData.template;
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Initialize tool logic after template is injected
    const event = new CustomEvent('tool-init', { detail: { toolId } });
    window.dispatchEvent(event);
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = 'auto';
    setTimeout(() => {
      modalBody.innerHTML = '';
    }, 300);
  }

  document.querySelectorAll('[data-open-tool]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const toolId = btn.getAttribute('data-open-tool');
      openModal(toolId);
    });
  });

  closeBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });
});

// Tool Templates and Config
const toolsConfig = {
  merge: {
    title: 'Merge PDF Files Free',
    template: `
      <div class="tool-ui">
        <p class="tool-description">Combine multiple PDF files into one document instantly. Drag, reorder, and merge PDFs online for free.</p>
        <div class="upload-zone" id="drop-zone">
          <span class="icon">📂</span>
          <p>Drag & drop PDFs here or click to browse</p>
          <input type="file" id="file-input" multiple accept=".pdf" style="display:none">
        </div>
        <div id="file-list" class="file-list"></div>
        <div class="progress-bar" id="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
        <button id="process-btn" class="btn btn-primary" style="width:100%" disabled>Merge & Download</button>
        <p class="privacy-note">✓ Your files never leave your device</p>
      </div>
    `
  },
  split: {
    title: 'Split PDF Online Free',
    template: `
      <div class="tool-ui">
        <p class="tool-description">Extract specific pages or split a PDF into individual pages. Choose your page range.</p>
        <div class="upload-zone" id="drop-zone">
          <span class="icon">✂️</span>
          <p>Click to upload PDF</p>
          <input type="file" id="file-input" accept=".pdf" style="display:none">
        </div>
        <div id="tool-settings" style="display:none">
          <div class="setting-group">
            <label>Page Range (e.g. 1-3, 5)</label>
            <input type="text" id="page-range" placeholder="1-5" class="input-field">
          </div>
          <div class="progress-bar" id="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
          <button id="process-btn" class="btn btn-primary" style="width:100%">Split & Download</button>
        </div>
        <p class="privacy-note">✓ Your files never leave your device</p>
      </div>
    `
  },
  compress: {
    title: 'Compress PDF Free',
    template: `
      <div class="tool-ui">
        <p class="tool-description">Reduce PDF file size while maintaining quality. Works best for text-heavy PDFs.</p>
        <div class="upload-zone" id="drop-zone">
          <span class="icon">📉</span>
          <p>Click to upload PDF</p>
          <input type="file" id="file-input" accept=".pdf" style="display:none">
        </div>
        <div id="tool-settings" style="display:none">
          <div class="stat-info" id="size-info"></div>
          <div class="progress-bar" id="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
          <button id="process-btn" class="btn btn-primary" style="width:100%">Compress & Download</button>
        </div>
        <p class="privacy-note">✓ Your files never leave your device</p>
      </div>
    `
  },
  'to-images': {
    title: 'Convert PDF to Images Free',
    template: `
      <div class="tool-ui">
        <p class="tool-description">Convert every PDF page to high-quality PNG images. Download all as a ZIP file.</p>
        <div class="upload-zone" id="drop-zone">
          <span class="icon">🖼️</span>
          <p>Click to upload PDF</p>
          <input type="file" id="file-input" accept=".pdf" style="display:none">
        </div>
        <div class="progress-bar" id="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
        <button id="process-btn" class="btn btn-primary" style="width:100%; display:none">Convert & Download ZIP</button>
        <p class="privacy-note">✓ Your files never leave your device</p>
      </div>
    `
  },
  rotate: {
    title: 'Rotate PDF Pages Free',
    template: `
      <div class="tool-ui">
        <p class="tool-description">Rotate one or all pages in your PDF. Fix orientation instantly.</p>
        <div class="upload-zone" id="drop-zone">
          <span class="icon">🔄</span>
          <p>Click to upload PDF</p>
          <input type="file" id="file-input" accept=".pdf" style="display:none">
        </div>
        <div id="preview-grid" class="preview-grid"></div>
        <div class="progress-bar" id="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
        <button id="process-btn" class="btn btn-primary" style="width:100%; display:none">Apply & Download</button>
        <p class="privacy-note">✓ Your files never leave your device</p>
      </div>
    `
  },
  watermark: {
    title: 'Add Watermark to PDF Free',
    template: `
      <div class="tool-ui">
        <p class="tool-description">Protect your documents by adding custom text watermarks.</p>
        <div class="upload-zone" id="drop-zone">
          <span class="icon">🏷️</span>
          <p>Click to upload PDF</p>
          <input type="file" id="file-input" accept=".pdf" style="display:none">
        </div>
        <div id="tool-settings" style="display:none">
          <input type="text" id="wm-text" placeholder="Watermark Text" class="input-field" style="width:100%; margin-bottom:12px; padding:12px; border-radius:8px; border:1px solid var(--border)">
          <div class="progress-bar" id="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
          <button id="process-btn" class="btn btn-primary" style="width:100%">Add Watermark & Download</button>
        </div>
        <p class="privacy-note">✓ Your files never leave your device</p>
      </div>
    `
  }
};
