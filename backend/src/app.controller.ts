import { Controller, Get, Redirect } from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { Public } from './auth/decorators/public.decorator';

@Controller()
export class AppController {
  @Public()
  @ApiExcludeEndpoint()
  @Get()
  @Redirect('/api/docs', 302)
  root() {
    return { url: '/api/docs' };
  }

  @Public()
  @ApiExcludeEndpoint()
  @Get('api')
  @Redirect('/api/docs', 302)
  apiRoot() {
    return { url: '/api/docs' };
  }
}
