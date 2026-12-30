import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold',
    'transition-[color,background-color,border-color,transform,opacity] duration-150',
    'disabled:pointer-events-none disabled:opacity-45',
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0",
    'outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.97]',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-[0.97]',
        outline:
          'border border-border bg-card hover:bg-secondary hover:text-secondary-foreground active:scale-[0.97]',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/70 active:scale-[0.97]',
        ghost: 'hover:bg-secondary hover:text-secondary-foreground active:scale-[0.97]',
        link: 'text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground',
        income: 'bg-income text-white hover:bg-income/90 active:scale-[0.97]',
        expense: 'bg-expense text-white hover:bg-expense/90 active:scale-[0.97]',
      },
      size: {
        default: 'h-10 px-4 py-2 has-[>svg]:px-3',
        // 36px di layar sentuh + padding cukup agar tetap nyaman di-tap di HP
        sm: 'h-9 gap-1.5 px-3 text-[13px] has-[>svg]:px-2.5',
        lg: 'h-11 px-5 text-sm has-[>svg]:px-4',
        icon: 'size-10',
        'icon-sm': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
