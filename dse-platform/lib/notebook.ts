import { supabase } from '@/lib/supabase';

export async function isNotebookItem(userId: string, itemType: 'question' | 'material', itemId: number) {
  const { data } = await supabase
    .from('notebooks')
    .select('id')
    .eq('user_id', userId)
    .eq('item_type', itemType)
    .eq('item_id', itemId)
    .maybeSingle();
  return !!data;
}

export async function addNotebookItem(params: {
  userId: string;
  itemType: 'question' | 'material';
  itemId: number;
  skillId: number | null;
  title: string;
  preview: string;
}) {
  const { error } = await supabase.from('notebooks').insert({
    user_id: params.userId,
    item_type: params.itemType,
    item_id: params.itemId,
    skill_id: params.skillId,
    title: params.title,
    preview: params.preview,
  });
  if (error) throw new Error(error.message);
}

export async function removeNotebookItem(userId: string, itemType: 'question' | 'material', itemId: number) {
  const { error } = await supabase
    .from('notebooks')
    .delete()
    .eq('user_id', userId)
    .eq('item_type', itemType)
    .eq('item_id', itemId);
  if (error) throw new Error(error.message);
}