import { Link } from "react-router-dom";
import { Search, Bell, Plus } from "lucide-react";

export default function Header() {
  return (
    <header className="h-16 bg-white border-b border-stone-200 flex items-center px-6 gap-8 sticky top-0 z-50">

      <Link to="/" className="flex items-center gap-2">
        <span className="bg-ember text-white w-7 h-7 rounded-lg flex items-center justify-center font-bold">
          e
        </span>

        <b className="text-lg text-stone-800">ember</b>
      </Link>

      <div className="flex items-center gap-3 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 w-96">
        <Search size={17} className="text-stone-400" />

        <input
          placeholder="Search videos, channels..."
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      <div className="ml-auto flex items-center gap-5">

        <Link
          to="/upload"
          className="flex items-center gap-2 bg-ember text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-600 transition"
        >
          <Plus size={16} />
          Create
        </Link>

        <button>
          <Bell size={19} />
        </button>

        <button className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-xs">
          JR
        </button>

      </div>
    </header>
  );
}