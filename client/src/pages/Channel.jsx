
import { Bell, Share2 } from "lucide-react";
import { useSelector } from "react-redux";
import { NavLink, Outlet } from "react-router-dom";

export default function Channel() {

    const ChannleData = useSelector(
        (state) => state.channleReducer.ChannleData
    );
    const myChannleVideos = useSelector(
        (state) => state.channleReducer.MyChanleVideos
    );

    if (!ChannleData) {
        return <div className="p-6">Loading...</div>;
    }
    return (
        <div>

            <div className="relative h-44 bg-gradient-to-r from-orange-400 to-ember overflow-hidden">
                <img
                    src={
                        ChannleData.banner ||
                        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80"
                    }
                    alt="banner"
                    className="w-full h-full object-cover opacity-40"
                />
            </div>

            <div className="px-6 bg-white border-b border-stone-200">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 pt-4">

                    <div className="-mt-14 relative z-10 w-24 h-24 rounded-2xl bg-ember text-white flex items-center justify-center text-3xl font-bold border-4 border-white shadow-lg shrink-0 overflow-hidden">

                        {ChannleData.channel_profile ? (
                            <img
                                src={ChannleData.channel_profile}
                                alt="profile"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            ChannleData.channel_name?.charAt(0).toUpperCase()
                        )}

                    </div>

                    <div className="flex-1 min-w-0">

                        <h1 className="text-xl font-bold font-heading text-stone-900">
                            {ChannleData.channel_name}
                        </h1>

                        <p className="text-sm text-stone-500 mt-0.5">
                            {ChannleData.csubscriber_count} subscribers · {myChannleVideos.length} videos
                        </p>

                        <p className="text-sm text-stone-500 mt-1 line-clamp-2">
                            {ChannleData.description || "No description available."}
                        </p>

                    </div>

                    <div className="flex gap-2 shrink-0 sm:pt-1">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-ember text-white text-sm font-semibold hover:bg-orange-600 transition">
                            <Bell size={15} /> Subscribe
                        </button>

                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600 hover:bg-stone-100 transition">
                            <Share2 size={15} /> Share
                        </button>
                    </div>

                </div>

                {/* Tabs */}
                <div className="flex gap-6 mt-5">
                    {["videos", "about", "community"].map((tab) => (
                        <NavLink
                            key={tab}
                            to={tab}
                            className={({ isActive }) =>
                                `pb-3 text-sm font-semibold uppercase transition border-b-2 ${
                                    isActive
                                        ? "border-ember text-ember"
                                        : "border-transparent text-stone-500 hover:text-stone-800"
                                }`
                            }
                        >
                            {tab}
                        </NavLink>
                    ))}
                </div>
            </div>

            {/* Active tab content */}
            <div className="px-6 py-6">
                <Outlet />
            </div>

        </div>
    );
}
