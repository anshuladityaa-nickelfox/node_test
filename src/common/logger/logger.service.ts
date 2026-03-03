import { Injectable, Logger as NestLogger } from '@nestjs/common';
import { Logger as WinstonLogger } from 'winston';
import { Inject } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class LoggerService extends NestLogger {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: WinstonLogger) { // Rule 23
    super();
  }

  log(message: string, context?: string) {
    this.winstonLogger.info(message, { context }); // Rule 29
  }

  error(message: string, trace?: string, context?: string) {
    this.winstonLogger.error(message, { trace, context }); // Rule 29
  }

  warn(message: string, context?: string) {
    this.winstonLogger.warn(message, { context }); // Rule 29
  }

  debug(message: string, context?: string) {
    this.winstonLogger.debug(message, { context }); // Rule 29
  }

  verbose(message: string, context?: string) {
    this.winstonLogger.verbose(message, { context }); // Rule 29
  }
}
