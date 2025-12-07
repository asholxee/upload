const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const { addFile, getAllFiles, getFileById, deleteFile } = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, uniqueSuffix + ext);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});

app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Файл не загружен' });
        }

        const fileData = {
            filename: req.file.filename,
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size
        };

        const savedFile = await addFile(fileData);
        res.json({
            success: true,
            message: 'Файл успешно загружен',
            file: savedFile
        });
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        res.status(500).json({ error: 'Ошибка при загрузке файла' });
    }
});

app.get('/api/files', async (req, res) => {
    try {
        const files = await getAllFiles();
        res.json(files);
    } catch (error) {
        console.error('Ошибка получения файлов:', error);
        res.status(500).json({ error: 'Ошибка при получении списка файлов' });
    }
});

app.get('/api/download/:id', async (req, res) => {
    try {
        const file = await getFileById(req.params.id);

        if (!file) {
            return res.status(404).json({ error: 'Файл не найден' });
        }

        const filePath = path.join(__dirname, 'uploads', file.filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'Файл не найден на сервере' });
        }

        res.download(filePath, file.originalname);
    } catch (error) {
        console.error('Ошибка скачивания:', error);
        res.status(500).json({ error: 'Ошибка при скачивании файла' });
    }
});

app.delete('/api/files/:id', async (req, res) => {
    try {
        const file = await getFileById(req.params.id);

        if (!file) {
            return res.status(404).json({ error: 'Файл не найден' });
        }

        const filePath = path.join(__dirname, 'uploads', file.filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await deleteFile(req.params.id);

        res.json({
            success: true,
            message: 'Файл успешно удален'
        });
    } catch (error) {
        console.error('Ошибка удаления:', error);
        res.status(500).json({ error: 'Ошибка при удалении файла' });
    }
});

app.get('/api/preview/:id', async (req, res) => {
    try {
        const file = await getFileById(req.params.id);

        if (!file) {
            return res.status(404).json({ error: 'Файл не найден' });
        }

        const filePath = path.join(__dirname, 'uploads', file.filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'Файл не найден на сервере' });
        }

        res.sendFile(filePath);
    } catch (error) {
        console.error('Ошибка просмотра:', error);
        res.status(500).json({ error: 'Ошибка при просмотре файла' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📁 Папка загрузок: ${uploadsDir}`);
});
