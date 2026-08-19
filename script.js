document.addEventListener('DOMContentLoaded', () => {
  // 1. Mouse Glow Effect
  const glow = document.querySelector('.cursor-glow');
  window.addEventListener('mousemove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });

  // 2. Set Tahun Footer Automatically
  document.getElementById('year').textContent = new Date().getFullYear();

  let globalProjects = [];

  // 3. Fetch Data dari JSON
  fetch('data.json')
    .then(response => response.json())
    .then(data => {
      globalProjects = data.projects;
      renderProfile(data.profile);
      renderProjects(globalProjects);
      setupFilters(globalProjects);
      setupModalListeners();
    })
    .catch(err => console.error('Gagal memuat data portofolio:', err));
});

function renderProfile(profile) {
  document.getElementById('user-name').textContent = profile.name;
  document.getElementById('user-role').textContent = profile.role;
  document.getElementById('user-bio').textContent = profile.bio;
}

function renderProjects(projects) {
  const grid = document.getElementById('project-grid');
  grid.innerHTML = '';

  projects.forEach(item => {
    const card = document.createElement('article');
    card.className = 'card';
    card.setAttribute('data-id', item.id);

    const techTags = item.tech.map(t => `<span class="tech-tag">${t}</span>`).join('');

    card.innerHTML = `
      <div>
        <span class="card-category">${item.category}</span>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </div>
      <div>
        <div class="tech-stack">${techTags}</div>
        <div class="card-footer-hint">
          <span>Klik untuk detail</span>
          <span>&rarr;</span>
        </div>
      </div>
    `;

    // Click event untuk buka modal
    card.addEventListener('click', () => openModal(item));

    grid.appendChild(card);
  });
}

function setupFilters(projects) {
  const filterContainer = document.getElementById('filter-container');
  const categories = ['all', ...new Set(projects.map(p => p.category))];

  filterContainer.innerHTML = '';

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `filter-btn ${cat === 'all' ? 'active' : ''}`;
    btn.textContent = cat === 'all' ? 'Semua' : cat;
    
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (cat === 'all') {
        renderProjects(projects);
      } else {
        const filtered = projects.filter(p => p.category === cat);
        renderProjects(filtered);
      }
    });

    filterContainer.appendChild(btn);
  });
}

/* --- LOGIKA MODAL POPUP --- */
const modal = document.getElementById('project-modal');
const closeBtn = document.getElementById('modal-close-btn');

function openModal(project) {
  document.getElementById('modal-category').textContent = project.category;
  document.getElementById('modal-title').textContent = project.title;
  document.getElementById('modal-desc').textContent = project.longDesc || project.desc;

  // Render Tech Stack
  const techContainer = document.getElementById('modal-tech');
  techContainer.innerHTML = project.tech.map(t => `<span class="tech-tag">${t}</span>`).join('');

  // Render Action Buttons (GitHub / Live Link)
  const actionsContainer = document.getElementById('modal-actions');
  actionsContainer.innerHTML = '';

  if (project.githubLink) {
    actionsContainer.innerHTML += `<a href="${project.githubLink}" target="_blank" rel="noopener" class="btn-secondary">GitHub Repo &nearr;</a>`;
  }
  if (project.liveLink) {
    actionsContainer.innerHTML += `<a href="${project.liveLink}" target="_blank" rel="noopener" class="btn-primary">Live Demo &nearr;</a>`;
  }

  // Tampilkan Modal & Kunci Scroll
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeModal() {
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

function setupModalListeners() {
  // Tombol Silang
  closeBtn.addEventListener('click', closeModal);

  // Klik di luar area modal card (overlay)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Tutup dengan tombol Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}