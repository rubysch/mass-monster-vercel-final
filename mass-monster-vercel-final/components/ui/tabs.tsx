
"use client";
import React from "react";
type TabsProps = { defaultValue: string; className?: string; children: React.ReactNode };
type Ctx = { value: string; setValue: (v:string)=>void };
const Ctx = React.createContext<Ctx | null>(null);
export function Tabs({ defaultValue, className, children }: TabsProps) {
  const [value, setValue] = React.useState(defaultValue);
  return <Ctx.Provider value={{value,setValue}}><div className={className}>{children}</div></Ctx.Provider>;
}
export function TabsList({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={`p-1 ${className||""}`}>{children}</div>;
}
export function TabsTrigger({ value, className, children }: { value: string; className?: string; children: React.ReactNode }) {
  const ctx = React.useContext(Ctx)!;
  const active = ctx.value === value;
  return <button onClick={()=>ctx.setValue(value)} className={`px-3 py-2 text-sm rounded-xl ${active?"bg-white shadow font-semibold":"opacity-70"} ${className||""}`} data-state={active?"active":"inactive"}>{children}</button>;
}
export function TabsContent({ value, className, children }: { value: string; className?: string; children: React.ReactNode }) {
  const ctx = React.useContext(Ctx)!;
  if (ctx.value !== value) return null;
  return <div className={className}>{children}</div>;
}
