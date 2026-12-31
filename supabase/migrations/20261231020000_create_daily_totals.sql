-- Cộng ở database vì API chỉ trả tối đa 1.000 dòng mỗi lần (F2.1).
-- security_invoker để RLS của expenses vẫn có hiệu lực; mặc định view bỏ qua RLS.
create view public.daily_totals with (security_invoker = true) as
  select user_id, spent_on, sum(amount) as total
  from public.expenses
  group by user_id, spent_on;

revoke all on public.daily_totals from anon, authenticated;
grant select on public.daily_totals to authenticated;
