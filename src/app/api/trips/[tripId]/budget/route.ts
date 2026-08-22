import { NextResponse } from 'next/server';
import { getExpenses } from '@/lib/repositories/expenseRepository';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, context: { params: Promise<{ tripId: string }> }) {
  try {
    const { tripId } = await context.params;
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: session.user.id },
      include: {
        stops: {
          include: { activities: true }
        }
      }
    });
    if (!trip) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const expenses = await getExpenses(tripId);
    
    let totalActivityCost = 0;
    for (const stop of trip.stops) {
      for (const act of stop.activities) {
        if (act.costCents) totalActivityCost += act.costCents;
      }
    }

    let totalExpenseCost = 0;
    const expenseBreakdown: Record<string, number> = {};
    for (const exp of expenses) {
      totalExpenseCost += exp.amountCents;
      expenseBreakdown[exp.category] = (expenseBreakdown[exp.category] || 0) + exp.amountCents;
    }

    const estimatedTotal = totalActivityCost + totalExpenseCost;
    const remaining = (trip.budgetCents || 0) - estimatedTotal;
    
    return NextResponse.json({
      success: true,
      data: {
        totalActivityCost,
        totalExpenseCost,
        estimatedTotal,
        budget: trip.budgetCents || 0,
        remaining,
        expenseBreakdown
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
