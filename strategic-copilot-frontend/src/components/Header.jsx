export default function Header() {
  return (
    <header className="border-b">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between">
        <h1 className="text-lg sm:text-xl md:text-2xl font-semibold">
          Strategic Copilot
        </h1>

        <span className="hidden sm:block text-sm text-gray-500">
          Tableau de bord projet
        </span>
      </div>
    </header>
  );
}
