export function Card({ children, ...props }: Omit<React.ComponentProps<"div">, "className">) {
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-white px-3.5 py-6 text-center text-muted" {...props}>
      {children}
    </div>
  );
}
