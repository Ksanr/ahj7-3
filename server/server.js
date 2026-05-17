const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
// Для раздачи статики фронтенда (пока отключу):
// app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const id = uuidv4();
    const ext = path.extname(file.originalname);
    const filename = id + ext;
    req.fileId = id;
    req.savedFilename = filename;
    cb(null, filename);
  },
});
const upload = multer({ storage });

const filesMetadata = [];

app.get('/files', (req, res) => {
  const list = filesMetadata.map(f => ({
    id: f.id,
    filename: f.originalname,
    path: `/files/${f.id}`,
  }));
  res.json(list);
});

app.get('/files/:id', (req, res) => {
  const meta = filesMetadata.find(f => f.id === req.params.id);
  if (!meta) return res.status(404).json({ error: 'File not found' });
  const filePath = path.join(uploadsDir, meta.savedFilename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on disk' });
  res.sendFile(filePath);
});

app.post('/files', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  const { fileId, savedFilename } = req;
  const originalname = req.file.originalname;
  filesMetadata.push({ id: fileId, originalname, savedFilename });
  res.status(201).json({ id: fileId, filename: originalname, path: `/files/${fileId}` });
});

app.delete('/files/:id', (req, res) => {
  const index = filesMetadata.findIndex(f => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'File not found' });
  const meta = filesMetadata[index];
  const filePath = path.join(uploadsDir, meta.savedFilename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  filesMetadata.splice(index, 1);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));