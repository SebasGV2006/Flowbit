import { Prisma } from '../../generated/prisma/client';

export const taskSelect = {
  id: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  order: true,
  userId: true,
} as const satisfies Prisma.TaskSelect;

export type TaskResponse = Prisma.TaskGetPayload<{
  select: typeof taskSelect;
}>;
