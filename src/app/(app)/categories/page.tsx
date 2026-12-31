import { BackLink } from "@/components/back-link";
import { CategoriesScreen } from "@/features/categories/categories-screen";
import { listCategories } from "@/features/categories/queries";

export default async function CategoriesPage() {
  const categories = await listCategories();

  return (
    <>
      <BackLink href="/more">Thêm</BackLink>
      <h1 className="text-[22px] font-bold">Danh mục</h1>
      <CategoriesScreen categories={categories} />
    </>
  );
}
