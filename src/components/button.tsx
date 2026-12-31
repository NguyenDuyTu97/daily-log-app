import { Icon, type IconName } from "./icon";

const STYLES = {
  primary: "min-h-12 bg-primary px-4 text-base text-white",
  secondary: "min-h-11 border border-primary bg-white px-3.5 text-[15px] text-primary",
  danger: "min-h-11 border border-danger bg-white px-3.5 text-[15px] text-danger",
  plain: "min-h-11 px-3.5 text-[15px] text-primary",
};

type Props = React.ComponentProps<"button"> & { icon: IconName; variant?: keyof typeof STYLES };

export function Button({ icon, variant = "primary", type = "button", children, ...props }: Props) {
  return (
    <button
      type={type}
      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] font-semibold disabled:cursor-default disabled:opacity-60 ${STYLES[variant]}`}
      {...props}
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}
