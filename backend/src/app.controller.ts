import { RotaPublica } from './auth/acesso.js';
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @RotaPublica()
  getHello(): string {
    return this.appService.getHello();
  }
}
