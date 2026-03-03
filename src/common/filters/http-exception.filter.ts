import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { Request, Response } from 'express';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { isObject } from 'lodash'; // Rule 30

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger) {} // Rule 23

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const res = exception.getResponse();
    const errorObj = isObject(res) ? (res as Record<string, any>) : { message: res }; // Rule 30

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      ...errorObj, // Rule 30
    };

    this.logger.error(`HTTP Exception: ${request.method} ${request.url} - ${status} - ${JSON.stringify(errorResponse)}`, (exception as Error).stack); // Rule 3, Rule 29

    response.status(status).json(errorResponse);
  }
}
