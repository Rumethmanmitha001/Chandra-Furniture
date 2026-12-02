import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiGeneralLimiter } from './middleware/rateLimiter.js';

// Route imports
import productsRoutes from './routes/products.routes.js';
import categoriesRoutes from './routes/categories.routes.js';
import discountsRoutes from './routes/discounts.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import sellerAuthRoutes from './routes/sellerAuth.routes.js';
import sellerDashboardRoutes from './routes/sellerDashboard.routes.js';
import sellerReportsRoutes from './routes/sellerReports.routes.js';
import aiBedroomRoutes from './routes/aiBedroom.routes.js';
import enquiriesRoutes from './routes/enquiries.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import savedSetsRoutes from './routes/savedSets.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allows image loading
  })
);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Dev flexible origin
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static folder for uploaded furniture photos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// General API rate limiter
app.use('/api', apiGeneralLimiter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    showroom: 'Chandra Furniture API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/products', productsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/discounts', discountsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/seller/auth', sellerAuthRoutes);
app.use('/api/seller/dashboard', sellerDashboardRoutes);
app.use('/api/seller/reports', sellerReportsRoutes);
app.use('/api/ai', aiBedroomRoutes);
app.use('/api/enquiries', enquiriesRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/saved-sets', savedSetsRoutes);

// Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`
🛋️ ========================================================
   CHANDRA FURNITURE SHOWROOM SERVER IS RUNNING
   Port: http://localhost:${PORT}
   Environment: ${process.env.NODE_ENV || 'development'}
   API Health: http://localhost:${PORT}/api/health
========================================================
  `);
});

export default app;
