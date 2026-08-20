import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService, TokenPair } from './auth.service';
import { RegisterDto, LoginDto } from './dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<{ user: any; tokens: TokenPair }> {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto): Promise<{ user: any; tokens: TokenPair }> {
    return this.authService.login(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body('refreshToken') refreshToken: string): Promise<{ tokens: TokenPair }> {
    const tokens = await this.authService.refreshTokens(refreshToken);
    return { tokens };
  }

  @Post('invite-code')
  async generateInviteCode(@CurrentUser('id') userId: string): Promise<{ inviteCode: string }> {
    const code = await this.authService.generateInviteCode(userId);
    return { inviteCode: code };
  }
}
