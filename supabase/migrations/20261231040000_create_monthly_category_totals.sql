-- Tổng chi theo tháng và danh mục (F6.1). security_invoker để RLS của expenses vẫn có hiệu lực.
create view public.monthly_category_totals with (security_invoker = true) as
  select
    user_id,
    -- Đổi sang timestamp không múi giờ để kết quả không phụ thuộc múi giờ của máy chủ.
    date_trunc('month', spent_on::timestamp)::date as month,
    category_id,
    sum(amount) as total
  from public.expenses
  group by 1, 2, 3;

revoke all on public.monthly_category_totals from anon, authenticated;
grant select on public.monthly_category_totals to authenticated;
