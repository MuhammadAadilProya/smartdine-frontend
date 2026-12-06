const VARIANTS = {
  primary: 'bg-flame text-white hover:bg-flame-soft',
  soft: 'bg-raised-2 text-flame hover:bg-honey/55',
  leaf: 'bg-leaf text-white hover:bg-leaf/90',
  secondary: 'bg-raised text-ink hover:bg-raised-2',
  ghost: 'text-ink-dim hover:bg-raised-2 hover:text-ink',
};

const SIZES = {
  sm: 'h-9 px-4 text-sm rounded-xl',
  md: 'h-11 px-5 text-sm rounded-2xl',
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
  const lift = variant === 'ghost' ? '' : size === 'sm' ? 'pop-sm' : 'pop';

  return (
    <button
      className={[
        'inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold',
        'transition-colors duration-200',
        'disabled:pointer-events-none disabled:opacity-45',
        lift,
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
