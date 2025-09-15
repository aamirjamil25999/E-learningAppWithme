import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from './config/db.js';  
import userRoutes from './routes/userRouter.js';
import coursesRoutes from './routes/coursesRouter.js';
import adminRoutes from './routes/adminRouter.js';
import helmet from 'helmet';
import Razorpay from 'razorpay';




export const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet())
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.get('/', (req, res) => {
    res.send("Server is working");
  });

// Routes

app.use('/api', userRoutes);
app.use('/api', coursesRoutes);
app.use('/api', adminRoutes);

// Connect to DB and Start Server
const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(` Server is running on port ${PORT}`)
    connectDB()
  });

