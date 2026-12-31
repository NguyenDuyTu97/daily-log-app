-- Không có dòng nghĩa là chưa đặt ngân sách hoặc chưa nhập thu nhập; không lưu số 0.
create table public.budgets (
  category_id uuid not null,
  month date not null check (extract(day from month) = 1),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  amount integer not null check (amount between 1 and 1000000000),
  primary key (category_id, month),
  -- Gồm cả user_id để không trỏ được tới danh mục của người khác (F7.5).
  foreign key (user_id, category_id) references public.categories (user_id, id)
);

create index budgets_user_month_idx on public.budgets (user_id, month);
create index budgets_user_category_idx on public.budgets (user_id, category_id);

create table public.incomes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  amount integer not null check (amount between 1 and 1000000000),
  primary key (user_id, month)
);

alter table public.budgets enable row level security;
alter table public.incomes enable row level security;

revoke all on public.budgets, public.incomes from anon, authenticated;
grant select, insert, update, delete on public.budgets, public.incomes to authenticated;

create policy "Chỉ chủ sổ được đọc và ghi" on public.budgets
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Chỉ chủ sổ được đọc và ghi" on public.incomes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Lưu cả màn trong một giao dịch: được hết hoặc không gì cả (F5). Số trống (null) thì xoá dòng tương ứng.
-- p_budgets: [{"category_id": "...", "amount": 3000000 hoặc null}]. Danh mục không có trong đó thì giữ nguyên.
create function public.save_month_plan(p_month date, p_income integer, p_budgets jsonb) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if p_income is null then
    delete from public.incomes where user_id = (select auth.uid()) and month = p_month;
  else
    insert into public.incomes (month, amount) values (p_month, p_income)
    on conflict (user_id, month) do update set amount = excluded.amount;
  end if;

  delete from public.budgets b
  using jsonb_to_recordset(p_budgets) as item (category_id uuid, amount integer)
  where b.user_id = (select auth.uid()) and b.month = p_month
    and b.category_id = item.category_id and item.amount is null;

  insert into public.budgets (category_id, month, amount)
  select item.category_id, p_month, item.amount
  from jsonb_to_recordset(p_budgets) as item (category_id uuid, amount integer)
  where item.amount is not null
  on conflict (category_id, month) do update set amount = excluded.amount;
end;
$$;

revoke execute on function public.save_month_plan(date, integer, jsonb) from public, anon;
grant execute on function public.save_month_plan(date, integer, jsonb) to authenticated;
