import React from "react";

export default function AppLayout(props: {
  main: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="min-h-screen app-bg text-ink-800">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px]">
          {/* MAIN */}
          <div className="p-3 md:p-4 lg:p-6">
            <div className="paper p-4 md:p-6">{props.main}</div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="lg:sticky lg:top-0 lg:h-screen border-l border-ink-700/20 bg-white/25 backdrop-blur-sm">
            {props.right}
          </aside>
        </div>
      </div>
    </div>
  );
}