import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './configs/db.js';
import authRoutes from './routes/auth.js';

const app = express();

await connectDB();

//app requests parsed using json
app.use(express.json());
app.use(cors());

//first route
app.get('/', (req, res)=> res.send('Server is running'))

// Auth routes
app.use('/api/auth', authRoutes);

//use available port, else default to port 4000
const PORT = process.env.PORT || 4000;

app.listen(PORT, ()=> console.log(`Server is running on port ${PORT}`))