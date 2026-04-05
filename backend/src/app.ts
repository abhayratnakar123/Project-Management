import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';

// middlewars
import { globalErrorHandler } from './middlewares/error.middleware';

// routes
import routes from './routes/index';
import { setupSwagger } from './swagger';

const app = express();

// Set up Swagger UI
setupSwagger(app);

// Security middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.NODE_ENV === 'development' ? 'http://localhost:8080' : 'your-production-url', // adjust for your frontend
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true,
  legacyHeaders: false,
});
// app.use('/api', limiter);

// Body and Cookie parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// Base Route
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Welcome to Project Management API' });
});

// API Routes
app.use('/api', routes);

// Global Error Handler
app.use(globalErrorHandler);

export default app;
