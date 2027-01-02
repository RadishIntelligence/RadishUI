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

export function ColumnsIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /><path d="M15 3v18" /></svg>;
}

export function CopyIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>;
}

export function ZoomInIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="11" x2="11" y1="8" y2="14" /><line x1="8" x2="14" y1="11" y2="11" /></svg>;
}

export function ZoomOutIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="8" x2="14" y1="11" y2="11" /></svg>;
}

export function RotateCwIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>;
}

export function RotateCcwIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>;
}

export function CircleXIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></svg>;
}

export function TrendingUpIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>;
}

export function TrendingDownIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><polyline points="22 17 13.5 8.5 8.5 13.5 2 7" /><polyline points="16 17 22 17 22 11" /></svg>;
}

export function ArrowUpIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></svg>;
}

export function ArrowDownIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>;
}

export function SquareIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><rect width="12" height="12" x="6" y="6" rx="2" fill="currentColor" /></svg>;
}

export function SparklesIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /></svg>;
}

export function WrenchIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>;
}

export function ThumbsUpIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /></svg>;
}

export function ThumbsDownIcon({ size = 16, ...props }: IconProps) {
  return <svg {...baseProps(size, props)}><path d="M17 14V2" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" /></svg>;
}
