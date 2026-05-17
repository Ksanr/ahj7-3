const API_BASE = process.env.API_BASE || '';

document.addEventListener('DOMContentLoaded', () => {
  const dndZone = document.getElementById('dnd-zone');
  const gallery = document.getElementById('gallery');

  async function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE}/files`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      addImageCard(data);
    } catch (err) {
      console.error('Ошибка загрузки:', err);
      alert('Не удалось загрузить файл');
    }
  }

  function addImageCard(fileData) {
    const card = document.createElement('div');
    card.classList.add('image-card');
    card.dataset.id = fileData.id;

    const img = document.createElement('img');
    img.src = `${API_BASE}${fileData.path}`; // путь /files/<id> на сервере
    img.alt = fileData.filename;
    img.loading = 'lazy';
    card.append(img);

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-btn');
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Удалить';
    deleteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteFile(fileData.id, card);
    });
    card.append(deleteBtn);

    const nameDiv = document.createElement('div');
    nameDiv.classList.add('file-name');
    nameDiv.textContent = fileData.filename;
    card.append(nameDiv);

    gallery.append(card);
  }

  async function deleteFile(id, cardElement) {
    try {
      const response = await fetch(`${API_BASE}/files/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      cardElement.remove();
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Не удалось удалить файл');
    }
  }

  async function loadFiles() {
    try {
      const response = await fetch(`${API_BASE}/files`);
      if (!response.ok) throw new Error('Failed to fetch files');
      const files = await response.json();
      files.forEach(fileData => addImageCard(fileData));
    } catch (err) {
      console.error('Ошибка загрузки списка файлов:', err);
    }
  }

  dndZone.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    input.addEventListener('change', (e) => {
      const files = Array.from(e.target.files);
      files.forEach(file => uploadFile(file));
      input.remove();
    });
    document.body.append(input);
    input.click();
  });

  dndZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dndZone.classList.add('drag-over');
  });

  dndZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dndZone.classList.remove('drag-over');
  });

  dndZone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dndZone.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        uploadFile(file);
      }
    });
  });

  loadFiles();
});