import { Controller, Get } from '@nestjs/common';
import { HealthCheckService, HttpHealthIndicator, HealthCheck } from '@nestjs/terminus'; // Rule 2
import { Public } from '@common/decorators/public.decorator';
import { ConfigService } from '@nestjs/config';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator, // Rule 2
    private configService: ConfigService,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  check() {
    const port = this.configService.get<number>('PORT') || 3000;
    const appUrl = `http://localhost:${port}/api/v1/`; // Rule 2

    return this.health.check([
      () => this.http.pingCheck('nestjs-app', appUrl), // Rule 2
      // () => this.db.pingCheck('database'), // Rule 2: pingDb() is private, use HttpHealthIndicator
    ]);
  }
}
