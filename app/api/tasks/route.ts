import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { CreateTaskSchema, TaskQuerySchema } from '@/lib/validations';
import { ZodError } from 'zod';

// ============================================================
// GET /api/tasks — fetch all tasks with optional filtering + sorting
// ============================================================
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const queryResult = TaskQuerySchema.safeParse({
      status: searchParams.get('status') ?? undefined,
      sort: searchParams.get('sort') ?? undefined,
      direction: searchParams.get('direction') ?? undefined,
    });

    if (!queryResult.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: queryResult.error.flatten() },
        { status: 400 }
      );
    }

    const { status, sort, direction } = queryResult.data;
    const supabase = await getSupabase();
    let query = supabase.from('tasks').select('*');

    // Filter by status (omit filter if "all" or undefined)
    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    // Sort — handle nulls last for due_date
    if (sort === 'due_date') {
      query = query.order('due_date', { ascending: direction === 'asc', nullsFirst: false });
    } else {
      query = query.order('created_at', { ascending: direction === 'asc' });
    }

    const { data, error } = await query;

    if (error) {
      console.error('[GET /api/tasks] Supabase error:', error);
      return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error('[GET /api/tasks] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ============================================================
// POST /api/tasks — create a new task
// ============================================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = CreateTaskSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('tasks')
      .insert(result.data)
      .select()
      .single();

    if (error) {
      console.error('[POST /api/tasks] Supabase error:', error);
      return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: err.flatten() },
        { status: 400 }
      );
    }
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    console.error('[POST /api/tasks] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
