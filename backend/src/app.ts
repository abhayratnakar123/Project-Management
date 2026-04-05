import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { globalErrorHandler } from './middlewares/error.middleware';
import routes from './routes/index';
import { setupSwagger } from './swagger';

const app = express();

setupSwagger(app);

app.use(helmet());
app.use(
  cors({
    origin: env.NODE_ENV === 'development' ? 'http://localhost:8080' : 'your-production-url',
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());


app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Welcome to Project Management API' });
});


app.use('/api', routes);

app.use(globalErrorHandler);

export default app;
