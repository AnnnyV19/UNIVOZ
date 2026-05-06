import search from "../../assets/search.png";

export default function Header() {
  return (
    <header className="bg-white pt-6 pb-3 px-5 shadow-sm flex justify-between items-center">
      <div className="flex items-center gap-2">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-xl shadow"
          style={{ background: "#503980" }}
        >
          🤟
        </div>
        <h1 className="text-xl font-extrabold" style={{ color: "#503980" }}>UNIVOZ</h1>
      </div>

      <div className="relative">
        <img
          src={search}
          alt="Buscar"
          className="absolute right-3 top-2.5 w-4 h-4 opacity-40"
        />
        <input
          className="py-2 pl-4 pr-10 rounded-full text-sm text-gray-600 bg-[#f5f3ff] border border-[#e0d9f7] focus:outline-none focus:ring-2 focus:ring-[#503980] w-44"
          type="text"
          placeholder="Buscar seña..."
        />
      </div>
    </header>
  );
}
