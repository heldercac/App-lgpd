"use client";

import type { ReactNode } from "react";

/** Select que envia o formulário ao mudar de valor. */
export function SelectAutomatico({ name, defaultValue, children, className = "" }: { name: string; defaultValue: string; children: ReactNode; className?: string }) {
  return (
    <select name={name} defaultValue={defaultValue} onChange={(e) => e.currentTarget.form?.requestSubmit()} className={className}>
      {children}
    </select>
  );
}
