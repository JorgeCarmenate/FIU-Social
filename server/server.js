import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import connectDB from './configs/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import orgRoutes from "./routes/orgRoutes.js";
import connectionRoutes from './routes/connectionRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';


const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

await connectDB();

app.use(express.json());
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res)=> res.send('Server is running'))

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orgs', orgRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/chatbot', chatbotRoutes);


const PORT = process.env.PORT || 4000;

app.listen(PORT, ()=> console.log(`Server is running on port ${PORT}`))