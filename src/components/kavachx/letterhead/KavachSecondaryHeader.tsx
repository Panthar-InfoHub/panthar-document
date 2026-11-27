"use client";

import React from "react";
import { CompanyConfig } from "@/types/document";

interface KavachSecondaryHeaderProps {
  companyConfig?: CompanyConfig;
}

export const KavachSecondaryHeader: React.FC<KavachSecondaryHeaderProps> = () => {
  return (
    <header className="w-full h-[28px] bg-transparent select-none relative z-10 shrink-0" />
  );
};

