const API_URL = 'http://localhost:3000/api';

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const filesGrid = document.getElementById('filesGrid');
const refreshButton = document.getElementById('refreshButton');
const progressContainer = document.getElementById('progressContainer');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const toast = document.getElementById('toast');

uploadArea.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
});

refreshButton.addEventListener('click', loadFiles);

async function handleFiles(files) {
    if (files.length === 0) return;

    for (let file of files) {
        await uploadFile(file);
    }

    loadFiles();
}

async function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
        progressContainer.style.display = 'block';
        progressFill.style.width = '0%';
        progressText.textContent = `Загрузка ${file.name}...`;

        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progressFill.style.width = percentComplete + '%';
                progressText.textContent = `Загрузка ${file.name}: ${Math.round(percentComplete)}%`;
            }
        });

        xhr.addEventListener('load', () => {
            if (xhr.status === 200) {
                showToast('Файл успешно загружен!', 'success');
                progressContainer.style.display = 'none';
                fileInput.value = '';
            } else {
                showToast('Ошибка при загрузке файла', 'error');
            }
        });

        xhr.addEventListener('error', () => {
            showToast('Ошибка при загрузке файла', 'error');
            progressContainer.style.display = 'none';
        });

        xhr.open('POST', `${API_URL}/upload`);
        xhr.send(formData);

    } catch (error) {
        console.error('Ошибка загрузки:', error);
        showToast('Ошибка при загрузке файла', 'error');
        progressContainer.style.display = 'none';
    }
}

async function loadFiles() {
    try {
        filesGrid.innerHTML = '<div class="loading">Загрузка файлов...</div>';

        const response = await fetch(`${API_URL}/files`);
        const files = await response.json();

        if (files.length === 0) {
            filesGrid.innerHTML = '<div class="loading">Нет загруженных файлов</div>';
            return;
        }

        filesGrid.innerHTML = '';
        files.forEach(file => {
            const fileCard = createFileCard(file);
            filesGrid.appendChild(fileCard);
        });

    } catch (error) {
        console.error('Ошибка загрузки файлов:', error);
        filesGrid.innerHTML = '<div class="loading">Ошибка при загрузке файлов</div>';
    }
}

function createFileCard(file) {
    const card = document.createElement('div');
    card.className = 'file-card';

    const isImage = file.mimetype.startsWith('image/');
    const isVideo = file.mimetype.startsWith('video/');
    const isAudio = file.mimetype.startsWith('audio/');
    const isPDF = file.mimetype === 'application/pdf';

    let previewContent;
    if (isImage) {
        previewContent = `<img src="${API_URL}/preview/${file.id}" alt="${file.originalname}">`;
    } else if (isVideo) {
        previewContent = `<div class="file-preview-icon">🎬</div>`;
    } else if (isAudio) {
        previewContent = `<div class="file-preview-icon">🎵</div>`;
    } else if (isPDF) {
        previewContent = `<div class="file-preview-icon">📄</div>`;
    } else {
        previewContent = `<div class="file-preview-icon">📎</div>`;
    }

    const fileSize = formatFileSize(file.size);
    const uploadDate = new Date(file.uploadDate).toLocaleDateString('ru-RU');

    card.innerHTML = `
    <div class="file-preview">
      ${previewContent}
    </div>
    <div class="file-info">
      <div class="file-name" title="${file.originalname}">${file.originalname}</div>
      <div class="file-meta">
        <span>${fileSize}</span>
        <span>${uploadDate}</span>
      </div>
      <div class="file-actions">
        <button class="download-btn" onclick="downloadFile(${file.id}, '${file.originalname}')">
          ⬇️ Скачать
        </button>
        <button class="delete-btn" onclick="deleteFile(${file.id})">
          🗑️ Удалить
        </button>
      </div>
    </div>
  `;

    return card;
}

async function downloadFile(id, filename) {
    try {
        window.location.href = `${API_URL}/download/${id}`;
        showToast(`Скачивание ${filename}...`, 'success');
    } catch (error) {
        console.error('Ошибка скачивания:', error);
        showToast('Ошибка при скачивании файла', 'error');
    }
}

async function deleteFile(id) {
    if (!confirm('Вы уверены, что хотите удалить этот файл?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/files/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showToast('Файл успешно удален', 'success');
            loadFiles();
        } else {
            showToast('Ошибка при удалении файла', 'error');
        }
    } catch (error) {
        console.error('Ошибка удаления:', error);
        showToast('Ошибка при удалении файла', 'error');
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

loadFiles();
