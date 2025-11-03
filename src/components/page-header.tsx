import type { FC, ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  children?: ReactNode;
};

export const PageHeader: FC<PageHeaderProps> = ({ title, children }) => {
  return (
    <div className="flex items-center justify-between">
      <h1 className="text-3xl font-bold tracking-tight font-headline text-primary">
        {title}
      </h1>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
};
