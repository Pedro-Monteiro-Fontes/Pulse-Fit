import 'dotenv/config';
import { env } from '@/config/env';
import { errorHandler } from '@/middlewares/errorHandler';
import apiRoutes from '@/routes';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Pulse Fit API',
      version: '1.0.0',
      description: 'API para gestão da academia Pulse Fit',
    },
    servers: [{ url: `http://localhost:${env.PORT}`, description: 'Development server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api', apiRoutes);

app.use(errorHandler);

app.listen(env.PORT, '0.0.0.0', () => {
  console.info(`🚀 Server running on http://localhost:${env.PORT}`);
  console.info(`📚 Swagger docs at http://localhost:${env.PORT}/docs`);
});
