import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import type { Response } from 'express';
import helmet from 'helmet';

@Catch()
class ErrosHttp implements ExceptionFilter {
  private readonly logger = new Logger(ErrosHttp.name);

  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    if (error instanceof HttpException && error.getStatus() < 500) {
      const body = error.getResponse();
      response.status(error.getStatus()).json(typeof body === 'string'
        ? { statusCode: error.getStatus(), message: body }
        : body);
      return;
    }

    this.logger.error('Erro interno ao processar a requisição.', error instanceof Error ? error.stack : undefined);
    const status = error instanceof HttpException ? error.getStatus() : 500;
    response.status(status).json({ statusCode: status, message: 'Erro interno do servidor.' });
  }
}

export function configurarHttp(app: INestApplication) {
  app.use(helmet({
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  }));
  const origens = (process.env.CORS_ORIGINS ?? '').split(',').map((origem) => origem.trim()).filter(Boolean);
  if (origens.includes('*')) throw new Error('Defina origens explícitas em CORS_ORIGINS.');
  app.enableCors({
    origin: origens,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  app.useGlobalFilters(new ErrosHttp());
}
