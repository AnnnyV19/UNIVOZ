import search from "../../assets/search.png";
export default function Header() {
  return (
    <header className="bg-univoz-light pt-8 pb-4 px-4 rounded-b-3xl shadow-sm flex flex-col items-center">
      <h1 className="text-2xl font-bold text-univoz-dark mb-4">UNIVOZ</h1>
      <div className="relative w-full max-w-md">
        <img 
        src={search}
        alt="Icono de buscar" 
        className="absolute right-4
         top-2.5 w-5 h-5 opacity-50" />
         
        <input
        className="w-full py-2 px-4 rounded-full text-gray-700 bg-white border  border-gray-400 focus:outline-none focus:ring-2 focus:ring-univoz-primary"
        type="text"
        placeholder="Buscar palabra o seña..."
      />
              
      </div>
      
    </header>
  );
}
