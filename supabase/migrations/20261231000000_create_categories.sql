create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> '' and char_length(name) <= 50),
  icon text not null default 'default',
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  -- Để khoản chi, ngân sách, mẫu cố định trỏ tới bằng cả user_id (F7.5).
  unique (user_id, id)
);

-- Chữ có dấu có hai cách mã hoá nhìn giống nhau nên phải normalize trước khi so (F4.2).
create unique index categories_user_name_key
  on public.categories (user_id, lower(normalize(btrim(name), NFC)));

alter table public.categories enable row level security;

revoke all on public.categories from anon, authenticated;
grant select, insert, update, delete on public.categories to authenticated;

create policy "Chỉ chủ sổ được đọc và ghi" on public.categories
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Tài khoản mới có sẵn 8 danh mục (F4.1). Chạy bằng quyền chủ hàm vì lúc này người dùng chưa đăng nhập.
create function public.create_default_categories() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.categories (user_id, name, icon, sort_order) values
    (new.id, 'Tiền nhà', 'home', 1),
    (new.id, 'Tiền ăn', 'food', 2),
    (new.id, 'Tiền gửi về', 'send', 3),
    (new.id, 'Tiền điện ở nhà', 'power', 4),
    (new.id, 'Tiền đăng ký mạng', 'wifi', 5),
    (new.id, 'Tiền quỹ bộ phận', 'team', 6),
    (new.id, 'Tiền cho AI agents', 'chip', 7),
    (new.id, 'Tiền khác (xăng xe, cắt tóc…)', 'other', 8);
  return new;
end;
$$;

revoke execute on function public.create_default_categories() from public, anon, authenticated;

create trigger create_default_categories
  after insert on auth.users
  for each row execute function public.create_default_categories();
