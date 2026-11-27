import type { ReactNode } from "react";

interface BodySplashSectionHeaderProps {
  children: ReactNode;
  description: string;
  tag: ReactNode;
}

export function BodySplashSectionHeader({ children, description, tag }: BodySplashSectionHeaderProps) {
  return <div className="mb-3 flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {tag}
        <h2 className="peract-serif-font text-base peract-font-weight-medium peract-font-color-default">{children}</h2>
      </div>
      <p className="text-xs peract-font-color-muted">{description}</p>
    </div>;
}
