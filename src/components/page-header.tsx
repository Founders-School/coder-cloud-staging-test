import type * as React from "react";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  /* One muted line under the title. */
  description?: React.ReactNode;
  /* Buttons on the right. */
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl leading-[26px] font-semibold tracking-[-0.015em]">
          {title}
        </h1>
        {description ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </header>
  );
}
