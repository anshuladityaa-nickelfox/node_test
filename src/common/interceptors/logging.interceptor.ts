import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger) {} // Rule 23

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const { method, url, ip } = req;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - now;
        this.logger.info(`[HTTP] ${method} ${url} - ${res.statusCode} - ${responseTime}ms - IP: ${ip}`); // Rule 29
      }),
      // Catch errors in the observable chain
      // catchError((error) => {
      //   const responseTime = Date.now() - now;
      //   this.logger.error(`[HTTP ERROR] ${method} ${url} - ${error.status || 500} - ${responseTime}ms - IP: ${ip}`, (error as Error).stack); // Rule 3
      //   throw error;
      // }),
    );
  }
}
