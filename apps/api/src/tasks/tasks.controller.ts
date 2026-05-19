import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser } from '../auth/types/auth-user.type';
import { CreateTaskDto } from './dto/create-task.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';
import { TaskResponse } from './types/task-response.type';

@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() createTaskDto: CreateTaskDto,
  ): Promise<TaskResponse> {
    return this.tasksService.create(user.id, createTaskDto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser): Promise<TaskResponse[]> {
    return this.tasksService.findAll(user.id);
  }

  @Patch('order')
  reorder(
    @CurrentUser() user: AuthUser,
    @Body() reorderTasksDto: ReorderTasksDto,
  ): Promise<TaskResponse[]> {
    return this.tasksService.reorder(user.id, reorderTasksDto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponse> {
    return this.tasksService.update(user.id, id, updateTaskDto);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ): Promise<{ id: string }> {
    return this.tasksService.remove(user.id, id);
  }
}
