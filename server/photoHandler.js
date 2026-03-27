import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import express from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function setupPhotoHandler(app, serverDir) {
  const uploadsDir = path.join(serverDir, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.use('/uploads', express.static(uploadsDir));

  app.post('/api/photo', (req, res) => {
    try {
      const { imageData } = req.body;
      if (!imageData) return res.status(400).json({ error: 'no imageData' });

      const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      const filename = `photo-${uuidv4()}.jpg`;
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, buffer);

      res.json({ photoUrl: `/uploads/${filename}` });
    } catch (err) {
      console.error('photo upload error', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/photos', (req, res) => {
    try {
      const files = fs.readdirSync(uploadsDir)
        .filter(f => f.endsWith('.jpg'))
        .map(f => `/uploads/${f}`);
      res.json({ photos: files });
    } catch {
      res.json({ photos: [] });
    }
  });
}

export function savePhoto(imageData) {
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');
  const filename = `photo-${uuidv4()}.jpg`;
  const filepath = path.join(uploadsDir, filename);
  fs.writeFileSync(filepath, buffer);
  return `/uploads/${filename}`;
}
