import { NextResponse } from 'next/server';
import { addExpense, getExpenses } from '@/lib/repositories/expenseRepository';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, context: { params: Promise<{ tripId: string }> }) {
  try {
    const { tripId } = await context.params;
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: session.user.id },
    });
    if (!trip) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const expenses = await getExpenses(tripId);
    return NextResponse.json({ success: true, data: expenses });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ tripId: string }> }) {
  try {
    const { tripId } = await context.params;
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: session.user.id },
    });
    if (!trip) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await request.json();
    const { category, amountCents, currency, date, notes } = body;

    const expense = await addExpense({
      tripId,
      category,
      amountCents: Number(amountCents),
      currency: currency || 'USD',
      date: new Date(date),
      notes
    });

    return NextResponse.json({ success: true, data: expense });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
