create table public.fixed_expenses (
  -- App tự tạo id để thử lại không tạo mẫu trùng.
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  description text not null check (btrim(description) <> '' and char_length(description) <= 200),
  category_id uuid not null,
  default_amount integer not null check (default_amount between 1 and 1000000000),
  -- Quá ngày này mà chưa ghi thì cảnh báo (F3.7). Tối đa 27 để tháng 2 vẫn có ngày cảnh báo (G10).
  remind_after_day smallint check (remind_after_day between 1 and 27),
  created_at timestamptz not null default now(),
  unique (user_id, id),
  foreign key (user_id, category_id) references public.categories (user_id, id)
);

create index fixed_expenses_user_category_idx on public.fixed_expenses (user_id, category_id);

create table public.fixed_expense_skips (
  fixed_expense_id uuid not null,
  month date not null check (extract(day from month) = 1),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (fixed_expense_id, month),
  foreign key (user_id, fixed_expense_id) references public.fixed_expenses (user_id, id) on delete cascade
);

create index fixed_expense_skips_user_idx on public.fixed_expense_skips (user_id, fixed_expense_id);

-- fixed_month là tháng của gợi ý, không đổi theo ngày chi (G7).
alter table public.expenses
  add column fixed_expense_id uuid,
  add column fixed_month date check (extract(day from fixed_month) = 1),
  add check (fixed_expense_id is null or fixed_month is not null),
  -- Mỗi mẫu một lần mỗi tháng (F3.4).
  add unique (fixed_expense_id, fixed_month),
  -- Xoá mẫu thì khoản đã ghi vẫn còn (F3.6).
  add foreign key (user_id, fixed_expense_id) references public.fixed_expenses (user_id, id)
    on delete set null (fixed_expense_id);

create index expenses_user_fixed_expense_idx on public.expenses (user_id, fixed_expense_id);

alter table public.fixed_expenses enable row level security;
alter table public.fixed_expense_skips enable row level security;

revoke all on public.fixed_expenses, public.fixed_expense_skips from anon, authenticated;
grant select, insert, update, delete on public.fixed_expenses, public.fixed_expense_skips to authenticated;

create policy "Chỉ chủ sổ được đọc và ghi" on public.fixed_expenses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Chỉ chủ sổ được đọc và ghi" on public.fixed_expense_skips
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Mẫu chưa ghi và chưa bỏ qua trong tháng, kèm số tiền gợi ý (F3.2, F3.4, F3.5).
create function public.pending_fixed_expenses(p_month date)
returns table (id uuid, description text, category_id uuid, amount integer, remind_after_day smallint)
language sql stable security invoker set search_path = ''
as $$
  select f.id, f.description, f.category_id,
    coalesce(
      (select e.amount from public.expenses e
       where e.fixed_expense_id = f.id order by e.fixed_month desc limit 1),
      f.default_amount
    ),
    f.remind_after_day
  from public.fixed_expenses f
  where not exists (
      select 1 from public.expenses e where e.fixed_expense_id = f.id and e.fixed_month = p_month)
    and not exists (
      select 1 from public.fixed_expense_skips s where s.fixed_expense_id = f.id and s.month = p_month)
  order by f.created_at;
$$;

revoke execute on function public.pending_fixed_expenses(date) from public, anon;
grant execute on function public.pending_fixed_expenses(date) to authenticated;
