import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import connectDB from './configs/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import orgRoutes from "./routes/orgRoutes.js";

const app = express();

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

await connectDB();

//app requests parsed using json
app.use(express.json());
app.use(cors());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//first route
app.get('/', (req, res)=> res.send('Server is running'))

// Auth routes
app.use('/api/auth', authRoutes);

// User routes
app.use('/api/users', userRoutes);

//use available port, else default to port 4000
const PORT = process.env.PORT || 4000;

app.use("/api/orgs", orgRoutes);

app.listen(PORT, ()=> console.log(`Server is running on port ${PORT}`))