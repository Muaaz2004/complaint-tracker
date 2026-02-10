import express from 'express';
import complaintRoutes from './routes/complaint.routes.js'; 
import logger from './middleware/logger.middleware.js';
import auth from './middleware/auth.middleware.js'; 
import path from 'path';

const app = express();

app.use(express.json());
app.use('/complaints', complaintRoutes);
app.use(logger);
app.use(express.static('public'));

export default app;
