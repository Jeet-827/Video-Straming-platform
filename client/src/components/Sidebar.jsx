
import { NavLink } from "react-router-dom";
import {
  Home,
  Bell,
  Compass,
  Bookmark,
  PlaySquare,
  Settings,
  User,
} from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-52 shrink-0 sticky top-16 h-[calc(100vh-4rem)] py-4 px-3 border-r border-gray-200 bg-white overflow-y-auto">

      {/* Navigation */}
      <nav className="flex flex-col gap-1">

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <Home size={19} />
          Home
        </NavLink>

        <NavLink
          to="/subscriptions"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <Bell size={19} />
          Subscriptions
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <Compass size={19} />
          Explore
        </NavLink>
        <NavLink
          to="/channel/1"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <User size={19} />
          Channel
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <Bookmark size={19} />
          Library
        </NavLink>

        <NavLink
          to="/your-videos"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <PlaySquare size={19} />
          Your videos
        </NavLink>

      </nav>

      {/* Subscriptions */}
      <div className="mt-6 px-2">

        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
          Subscriptions
        </h3>

        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">
            A
          </div>
          <span className="text-sm text-gray-600">Alex Morgan</span>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">
            T
          </div>
          <span className="text-sm text-gray-600">TechNomad</span>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">
            W
          </div>
          <span className="text-sm text-gray-600">Wanderlust+</span>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">
            C
          </div>
          <span className="text-sm text-gray-600">CineWorld</span>
        </div>

      </div>

      {/* Settings */}
      <div className="mt-auto">

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive
              ? "bg-orange-100 text-orange-600 font-semibold"
              : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <Settings size={19} />
          Settings
        </NavLink>

      </div>

    </aside>
  );
}
