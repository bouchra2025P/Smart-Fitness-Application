"use client";

import { useEffect } from "react";

export function Toast({ message }) {
  useEffect(() => {
    const t = setTimeout(() => {}, 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 bg-black text-white px-4 py-2 rounded-lg shadow-lg">
      {message}
    </div>
  );
}