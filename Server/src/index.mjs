import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mern';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log(`MongoDB connecté : ${MONGO_URI}`))
  .catch((err) => console.error('Erreur de connexion MongoDB :', err.message));

const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];

app.get('/api/health', (req, res) => {
  res.json({
    message: 'API is running',
    database: dbStates[mongoose.connection.readyState] ?? 'unknown',
  });
});

const PORT = process.env.PORT || 9000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
