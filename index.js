import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import user from './routes/userRoutes.js';
import employee from './routes/employeeRoutes.js';
import dashboard from './routes/dashboardRoutes.js';
import cost from './routes/costRoutes.js';
import supply from './routes/supplyRoutes.js';
import bill from './routes/billRoutes.js';
import { crearGastosPorSalario } from './jobs/crearGastosPorSalario.js';
import report from './routes/reportRoutes.js';

dotenv.config();
crearGastosPorSalario();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Import routes
app.use("/api",user,employee,dashboard,cost, supply, bill,report);

//Database connection
connectDB();


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

