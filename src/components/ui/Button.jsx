const VARIANTS = {
  primary: 'bg-flame text-white border-2 border-ink',
  honey: 'bg-honey text-ink border-2 border-ink',
  leaf: 'bg-leaf text-white border-2 border-ink',
  secondary: 'bg-raised text-ink border-2 border-ink',
  ghost: 'text-ink-dim hover:text-ink hover:bg-raised-2 border-2 border-transparent',
};
 
const SIZES = {
  sm: 'h-9 px-4 text-sm rounded-xl',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-13 px-7 text-[15px] rounded-2xl',
};
 
export default function Button({
  variant = 'primary',
  size = 'md',
  full = false,
  className = '',
  children,
  ...props
}) {
  const popClass = variant === 'ghost' ? '' : size === 'sm' ? 'pop-sm' : 'pop';
 
  return (
    <button
      className={[
        'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold',
        'disabled:pointer-events-none disabled:opacity-45',
        popClass,
        VARIANTS[variant],
        SIZES[size],
        full ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
 