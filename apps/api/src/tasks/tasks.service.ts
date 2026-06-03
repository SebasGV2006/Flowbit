import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksGateway } from './tasks.gateway';
import { taskSelect, TaskResponse } from './types/task-response.type';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly tasksGateway: TasksGateway,
  ) {}

  async create(userId: string, createTaskDto: CreateTaskDto): Promise<TaskResponse> {
    try {
      const order =
        createTaskDto.order ?? (await this.prisma.task.count({ where: { userId } }));

      const task = await this.prisma.task.create({
        data: {
          title: createTaskDto.title,
          description: createTaskDto.description,
          status: createTaskDto.status,
          priority: createTaskDto.priority,
          order,
          userId,
        },
        select: taskSelect,
      });

      this.tasksGateway.emitTaskCreated(userId, task);

      return task;
    } catch (error) {
      this.throwHttpError(error, 'Unexpected error creating task');
    }
  }

  async findAll(userId: string): Promise<TaskResponse[]> {
    try {
      return await this.prisma.task.findMany({
        where: {
          userId,
        },
        orderBy: [
          {
            order: 'asc',
          },
          {
            id: 'asc',
          },
        ],
        select: taskSelect,
      });
    } catch (error) {
      this.throwHttpError(error, 'Unexpected error getting tasks');
    }
  }

  async update(
    userId: string,
    taskId: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponse> {
    try {
      await this.ensureTaskBelongsToUser(userId, taskId);

      const task = await this.prisma.task.update({
        where: {
          id: taskId,
        },
        data: updateTaskDto,
        select: taskSelect,
      });

      this.tasksGateway.emitTaskUpdated(userId, task);

      return task;
    } catch (error) {
      this.throwHttpError(error, 'Unexpected error updating task');
    }
  }

  async remove(userId: string, taskId: string): Promise<{ id: string }> {
    try {
      await this.ensureTaskBelongsToUser(userId, taskId);
      await this.prisma.task.delete({
        where: {
          id: taskId,
        },
      });

      this.tasksGateway.emitTaskDeleted(userId, taskId);

      return { id: taskId };
    } catch (error) {
      this.throwHttpError(error, 'Unexpected error deleting task');
    }
  }

  async reorder(
    userId: string,
    reorderTasksDto: ReorderTasksDto,
  ): Promise<TaskResponse[]> {
    try {
      const ids = reorderTasksDto.items.map((item) => item.id);
      const uniqueIds = new Set(ids);

      if (uniqueIds.size !== ids.length) {
        throw new BadRequestException('Task ids must be unique');
      }

      const ownedTasksCount = await this.prisma.task.count({
        where: {
          userId,
          id: {
            in: ids,
          },
        },
      });

      if (ownedTasksCount !== ids.length) {
        throw new NotFoundException('One or more tasks were not found');
      }

      await this.prisma.$transaction(
        reorderTasksDto.items.map((item) =>
          this.prisma.task.update({
            where: {
              id: item.id,
            },
            data: {
              order: item.order,
            },
          }),
        ),
      );

      const tasks = await this.findAll(userId);
      this.tasksGateway.emitTasksReordered(userId, tasks);

      return tasks;
    } catch (error) {
      this.throwHttpError(error, 'Unexpected error reordering tasks');
    }
  }

  private async ensureTaskBelongsToUser(
    userId: string,
    taskId: string,
  ): Promise<void> {
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
      select: {
        id: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }
  }

  private throwHttpError(error: unknown, message: string): never {
    if (error instanceof HttpException) {
      throw error;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new NotFoundException('Task not found');
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'EACCES'
    ) {
      throw new ServiceUnavailableException(
        'Database access denied. Verify DATABASE_URL permissions and migrations.',
      );
    }

    this.logger.error(message, error);
    throw new InternalServerErrorException(message);
  }
}
