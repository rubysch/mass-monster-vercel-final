
"use client";
import React from "react";
export function Accordion({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
export function AccordionItem({ value, children }: { value: string; children: React.ReactNode }) {
  return <div data-value={value} className="border-b">{children}</div>;
}
export function AccordionTrigger({ children }: { children: React.ReactNode }) {
  return <button className="w-full flex justify-between items-center py-3 text-left font-medium">
    <span>{children}</span><span className="text-slate-400">▾</span></button>;
}
export function AccordionContent({ children }: { children: React.ReactNode }) {
  return <div className="pb-3">{children}</div>;
}
