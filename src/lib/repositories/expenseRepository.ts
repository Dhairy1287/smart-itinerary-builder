import { prisma } from '../prisma';

export async function addExpense(data: {
  tripId: string;
  category: string;
  amountCents: number;
  currency: string;
  date: Date;
  notes?: string;
}) {
  return prisma.expense.create({ data });
}

export async function getExpenses(tripId: string) {
  return prisma.expense.findMany({
    where: { tripId },
    orderBy: { date: 'desc' },
  });
}

export async function updateExpense(id: string, data: Partial<{
  category: string;
  amountCents: number;
  currency: string;
  date: Date;
  notes: string;
}>) {
  return prisma.expense.update({ where: { id }, data });
}

export async function deleteExpense(id: string) {
  return prisma.expense.delete({ where: { id } });
}
