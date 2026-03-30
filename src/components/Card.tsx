"use client";

import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({ children, className = "", hover = true, onClick }: CardProps) {
  const baseClasses = "bg-surface rounded-2xl shadow-lg border border-primary/10 transition-all duration-300";
  const hoverClasses = hover ? "hover:shadow-xl hover:scale-[1.02]" : "";
  const interactiveClasses = onClick ? "cursor-pointer" : "";
  
  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${interactiveClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
