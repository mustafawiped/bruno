import type { ButtonHTMLAttributes, Ref } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cx } from '../lib/cx';

export type ButtonVariant = 'primary' | 'reward' | 'danger' | 'secondary' | 'ghost' | 'onDark';

interface StyleProps {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  block?: boolean;
  /** Looks inactive but stays clickable; the handler explains what is missing. */
  idle?: boolean;
}

const dataAttrs = ({ variant = 'primary', size = 'md', block, idle }: StyleProps) => ({
  'data-variant': variant,
  'data-size': size,
  'data-block': block ? '' : undefined,
  'data-idle': idle ? '' : undefined,
});

export function Button3D({
  variant,
  size,
  block,
  idle,
  className,
  type = 'button',
  ref,
  ...rest
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('btn3d', className)}
      {...dataAttrs({ variant, size, block, idle })}
      {...rest}
    />
  );
}

export function LinkButton({ variant, size, block, className, ...rest }: StyleProps & LinkProps) {
  return <Link className={cx('btn3d', className)} {...dataAttrs({ variant, size, block })} {...rest} />;
}
