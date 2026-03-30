"use client";

import LanguageSelector from "@/components/LanguageSelector";

export default function ClientLanguageBar() {
  return (
    <div className="w-full flex justify-end px-4 py-2 bg-gray-50 border-b">
      <div className="w-40">
        <LanguageSelector />
      </div>
    </div>
  );
}
