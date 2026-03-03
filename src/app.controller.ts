import { Controller, Get } from '@nestjs/common';
import { AppService } from '@app/app.service';
import { Public } from '@common/decorators/public.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  getHello(): { message: string } { // Rule 42: Structured JSON
    return { message: this.appService.getHello() };
  }
}
