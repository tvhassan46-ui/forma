import { Link } from 'react-router-dom';
import { cx } from '../../lib/format';

export function Logo({ light = false, onClick, className }: { light?: boolean; onClick?: () => void; className?: string }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      dir="ltr"
      aria-label="FORMA — home"
      className={cx(
        'inline-flex items-baseline gap-2 leading-none select-none',
        light ? 'text-ivory' : 'text-charcoal',
        className,
      )}
    >
      <span className="font-sans text-[1.2rem] font-semibold tracking-[0.33em] md:text-[1.3rem]">FORMA</span>
      <span aria-hidden="true" className={cx('mb-[0.1rem] inline-block h-[5px] w-[5px] rounded-full', light ? 'bg-taupe' : 'bg-taupe')} />
    </Link>
  );
}
