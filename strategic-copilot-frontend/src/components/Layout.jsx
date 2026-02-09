import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  return (
    <div className="min-h-screen w-full bg-gray-50/80 flex">
      <Sidebar />
      <main className="flex-1 min-w-0 lg:pl-0 pl-14 pt-14 lg:pt-0">
        <header className="sticky top-0 z-10 hidden lg:flex h-14 border-b border-gray-200 bg-white/95 backdrop-blur items-center px-6">
          <span className="text-sm font-semibold text-gray-700">
            Agentic AI — Talent & Project Strategic Copilot
          </span>
        </header>
        <div className="pb-10 pt-6 lg:pt-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
