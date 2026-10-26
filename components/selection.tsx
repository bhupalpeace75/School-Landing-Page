"use client";
import { createContext, useContext, useState } from "react";
import Link from "next/link";
const Selection = createContext({
  quantity: 1,
  setQuantity: (_value: number) => {},
});
export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <Selection.Provider value={{ quantity, setQuantity }}>
      {children}
    </Selection.Provider>
  );
}
export const useSelection = () => useContext(Selection);
export function VisitLink({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { quantity } = useSelection();
  return (
    <Link href={`/checkout?quantity=${quantity}`} className={className}>
      {children}
    </Link>
  );
}
