import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import cityRoutes from './routes/cities.js';
import accommodationRoutes from './routes/accommodations.js';
import busRoutes from './routes/busRoutes.js';
import nearbyPlacesRoutes from './routes/nearbyPlaces.js';
import foodPlacesRoutes from './routes/foodPlaces.js';
import destinationsRoutes from './routes/destinations.js';
import shoppingRoutes from './routes/shopping.js';
import searchRoutes from './routes/search.js';
import tripRoutes from './routes/trips.js';
import adminRoutes from './routes/admin.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SAHAYATRI API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/accommodations', accommodationRoutes);
app.use('/api/bus-routes', busRoutes);
app.use('/api/nearby-places', nearbyPlacesRoutes);
app.use('/api/food-places', foodPlacesRoutes);
app.use('/api/destinations', destinationsRoutes);
app.use('/api/shopping', shoppingRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
