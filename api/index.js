const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Diary = require('../models/Diary');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

let isConnected = false;

async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI 환경변수가 설정되지 않았습니다.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
}

app.get('/api/diaries', async (req, res) => {
  try {
    await connectDB();
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.json(diaries);
  } catch (err) {
    res.status(500).json({ message: '일기 목록 조회 실패', error: err.message });
  }
});

app.post('/api/diaries', async (req, res) => {
  try {
    await connectDB();
    const { title, content, mood } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: '제목과 내용을 모두 입력하세요.' });
    }
    const diary = await Diary.create({ title, content, mood });
    res.status(201).json(diary);
  } catch (err) {
    res.status(400).json({ message: '일기 저장 실패', error: err.message });
  }
});

app.delete('/api/diaries/:id', async (req, res) => {
  try {
    await connectDB();
    const deleted = await Diary.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: '삭제할 일기를 찾을 수 없습니다.' });
    }
    res.json({ message: '삭제 완료' });
  } catch (err) {
    res.status(500).json({ message: '일기 삭제 실패', error: err.message });
  }
});

if (process.env.VERCEL !== '1') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
