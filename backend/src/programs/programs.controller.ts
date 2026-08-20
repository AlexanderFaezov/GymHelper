import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('api/programs')
export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  @Public()
  @Get()
  async findAll(@CurrentUser('id') userId?: string) {
    return this.programsService.findAll(userId);
  }

  @Get('active')
  async getActiveProgram(@CurrentUser('id') userId: string) {
    return this.programsService.getActiveProgram(userId);
  }

  @Get('calendar')
  async getCalendar(@CurrentUser('id') userId: string) {
    return this.programsService.getCalendar(userId);
  }

  @Public()
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.programsService.findOne(id, userId);
  }

  @Post()
  async create(
    @Body() dto: CreateProgramDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    const isSystem = role === 'ADMIN';
    return this.programsService.create(dto, userId, isSystem);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProgramDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    const isAdmin = role === 'ADMIN';
    return this.programsService.update(id, dto, userId, isAdmin);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    const isAdmin = role === 'ADMIN';
    return this.programsService.remove(id, userId, isAdmin);
  }

  @Post(':id/activate')
  async activateProgram(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.programsService.activateProgram(id, userId);
  }
}
