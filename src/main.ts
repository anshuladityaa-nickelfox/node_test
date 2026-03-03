import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '@common/interceptors/response-transform.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';
import { WINSTON_MODULE_NEST_PROVIDER, WINSTON_MODULE_PROVIDER } from 'nest-winston';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Rule 35: Set app logger
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  const winstonLogger = app.get(WINSTON_MODULE_PROVIDER); // Get the Winston logger instance

  const port = configService.get<number>('PORT') || 3000;

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Rule 30: Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter(winstonLogger));

  // Rule 35: Global interceptors
  app.useGlobalInterceptors(
    new ResponseTransformInterceptor(),
    new LoggingInterceptor(winstonLogger), // Pass the Winston logger instance
  );

  app.enableCors({
    origin: true, // Allow all origins for simplicity in example, configure properly in production
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Rule 9: Cookie parser
  app.use(cookieParser());

  await app.listen(port);
  const appLogger = new Logger('NestApplication'); // Use Nest's built-in Logger for app startup messages
  appLogger.log(`Application is running on: ${await app.getUrl()}`);
  winstonLogger.info(`Application is running on: ${await app.getUrl()}`); // Rule 29
}
bootstrap();
