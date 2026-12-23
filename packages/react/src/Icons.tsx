import type { SVGProps } from 'react';

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> {
  size?: number;
}

function baseProps(size: number, props: IconProps) {
  return {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    ...props,
  };
}

export function CheckIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M4 12l5 5L20 6" /></svg>;
}

export function ChevronDownIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m6 9 6 6 6-6" /></svg>;
}

export function ChevronUpIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m18 15-6-6-6 6" /></svg>;
}

export function ChevronLeftIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m15 18-6-6 6-6" /></svg>;
}

export function ChevronRightIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m9 18 6-6-6-6" /></svg>;
}

export function XIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>;
}

export function CircleCheckIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>;
}

export function InfoIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>;
}

export function TriangleAlertIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>;
}

export function FileTextIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>;
}

export function Trash2Icon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>;
}

export function SearchIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;
}

export function EyeIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>;
}

export function EyeOffIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></svg>;
}

export function PlusIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M5 12h14" /><path d="M12 5v14" /></svg>;
}

export function StarIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
}

export function CalendarIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></svg>;
}

export function ClockIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
}

export function ChevronsLeftIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m11 17-5-5 5-5" /><path d="m18 17-5-5 5-5" /></svg>;
}

export function ChevronsRightIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m6 17 5-5-5-5" /><path d="m13 17 5-5-5-5" /></svg>;
}

export function FilterIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>;
}
