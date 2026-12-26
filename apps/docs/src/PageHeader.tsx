import { Breadcrumb, type BreadcrumbItem } from '@radishintelligence/radish-ui-react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode, Ref } from 'react';

type PageHeaderProps = {
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  back?: { href: string; label: string };
  breadcrumb?: readonly BreadcrumbItem[];
  breadcrumbLabel?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, titleRef, back, breadcrumb, breadcrumbLabel, actions }: PageHeaderProps) {
  return <>
    {breadcrumb && breadcrumb.length > 0
      ? <Breadcrumb className="page-header-breadcrumb" items={breadcrumb} label={breadcrumbLabel} />
      : back && <a className="page-back page-header-back" href={back.href}><ArrowLeft size={16} aria-hidden="true" />{back.label}</a>}
    <div className="page-title">
      <h1 ref={titleRef} tabIndex={-1}>{title}</h1>
      {actions && <div className="page-title-actions">{actions}</div>}
    </div>
  </>;
}
