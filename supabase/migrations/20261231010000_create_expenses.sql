create table public.expenses (
  -- App tự tạo id để bấm lại hoặc thử lại không ghi thành hai khoản (F1.7, F1.8).
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  spent_on date not null,
  day_part text check (day_part in ('morning', 'noon', 'evening')),
  description text not null check (btrim(description) <> '' and char_length(description) <= 200),
  amount integer not null check (amount between 1 and 1000000000),
  category_id uuid not null,
  created_at timestamptz not null default now(),
  -- Gồm cả user_id để không trỏ được tới danh mục của người khác (F7.5).
  foreign key (user_id, category_id) references public.categories (user_id, id)
);

create index expenses_user_spent_on_idx on public.expenses (user_id, spent_on);
create index expenses_user_category_idx on public.expenses (user_id, category_id);

alter table public.expenses enable row level security;

revoke all on public.expenses from anon, authenticated;
grant select, insert, update, delete on public.expenses to authenticated;

create policy "Chỉ chủ sổ được đọc và ghi" on public.expenses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
