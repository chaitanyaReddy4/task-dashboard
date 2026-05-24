import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { UpdateTaskSchema, TaskIdSchema } from '@/lib/validations';

type RouteContext = { params: Promise<{ id: string }> };

// ============================================================
// PATCH /api/tasks/:id — partial update
// ============================================================
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const params = await context.params;
    const idResult = TaskIdSchema.safeParse(params);

    if (!idResult.success) {
      return NextResponse.json(
        { error: 'Invalid task ID', details: idResult.error.flatten() },
        { status: 400 }
      );
    }

    const body = await request.json();
    const result = UpdateTaskSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = await getSupabase();

    // Check task exists first
    const { data: existing, error: findError } = await supabase
      .from('tasks')
      .select('id')
      .eq('id', idResult.data.id)
      .single();

    if (findError || !existing) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const { data, error } = await supabase
      .from('tasks')
      .update(result.data)
      .eq('id', idResult.data.id)
      .select()
      .single();

    if (error) {
      console.error('[PATCH /api/tasks/:id] Supabase error:', error);
      return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    console.error('[PATCH /api/tasks/:id] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ============================================================
// DELETE /api/tasks/:id — remove a task
// ============================================================
export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const params = await context.params;
    const idResult = TaskIdSchema.safeParse(params);

    if (!idResult.success) {
      return NextResponse.json(
        { error: 'Invalid task ID', details: idResult.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = await getSupabase();

    // Check task exists first
    const { data: existing, error: findError } = await supabase
      .from('tasks')
      .select('id')
      .eq('id', idResult.data.id)
      .single();

    if (findError || !existing) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', idResult.data.id);

    if (error) {
      console.error('[DELETE /api/tasks/:id] Supabase error:', error);
      return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
    }

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error('[DELETE /api/tasks/:id] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
