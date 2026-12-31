-- G8: xoá tài khoản thì mọi dữ liệu của người đó mất theo, dữ liệu người khác giữ nguyên.
-- Chạy trên dự án thử: npx supabase db query --remote=<ref> --file tests/db/delete-account.sql
-- Luôn kết thúc bằng lỗi để database hoàn tác toàn bộ; đọc kết quả trong thông báo lỗi.
do $$
declare
  v_user uuid := gen_random_uuid();
  v_category uuid;
  v_fixed uuid := gen_random_uuid();
  v_table text;
  v_count bigint;
  v_others_before jsonb := '{}';
  v_others_after jsonb := '{}';
  v_empty text[] := '{}';
  v_left text[] := '{}';
  v_tables text[];
begin
  -- Lấy từ danh mục hệ thống để bảng thêm sau này cũng được kiểm tra.
  select array_agg(c.table_name::text order by c.table_name) into v_tables
  from information_schema.columns c
  join information_schema.tables t using (table_schema, table_name)
  where c.table_schema = 'public' and c.column_name = 'user_id' and t.table_type = 'BASE TABLE';

  insert into auth.users (id, email) values (v_user, 'g8-' || v_user || '@example.com');
  select id into strict v_category from public.categories where user_id = v_user and icon = 'home';

  insert into public.budgets (user_id, category_id, month, amount) values (v_user, v_category, '2001-01-01', 1000);
  insert into public.incomes (user_id, month, amount) values (v_user, '2001-01-01', 1000);
  insert into public.fixed_expenses (id, user_id, description, category_id, default_amount)
    values (v_fixed, v_user, 'test G8', v_category, 1000);
  insert into public.fixed_expense_skips (user_id, fixed_expense_id, month) values (v_user, v_fixed, '2001-02-01');
  insert into public.expenses (id, user_id, spent_on, description, amount, category_id, fixed_expense_id, fixed_month)
    values (gen_random_uuid(), v_user, '2001-01-05', 'test G8', 1000, v_category, v_fixed, '2001-01-01');

  foreach v_table in array v_tables loop
    execute format('select count(*) from public.%I where user_id = $1', v_table) into v_count using v_user;
    if v_count = 0 then v_empty := v_empty || v_table; end if;
    execute format('select count(*) from public.%I where user_id <> $1', v_table) into v_count using v_user;
    v_others_before := v_others_before || jsonb_build_object(v_table, v_count);
  end loop;
  if v_empty <> '{}' then raise exception 'G8 HONG: chua co du lieu mau cho bang %', v_empty; end if;

  delete from auth.users where id = v_user;

  foreach v_table in array v_tables loop
    execute format('select count(*) from public.%I where user_id = $1', v_table) into v_count using v_user;
    if v_count > 0 then v_left := v_left || v_table; end if;
    execute format('select count(*) from public.%I where user_id <> $1', v_table) into v_count using v_user;
    v_others_after := v_others_after || jsonb_build_object(v_table, v_count);
  end loop;

  if v_left <> '{}' then raise exception 'G8 HONG: con sot du lieu o bang %', v_left; end if;
  if v_others_before <> v_others_after then raise exception 'G8 HONG: du lieu nguoi khac bi doi'; end if;
  raise exception 'G8 DAT: da kiem tra % (hoan tac)', v_tables;
end;
$$;
