import { videos } from "../data/videos";
import VideoCard from "../components/VideoCard";
import { Bell, Share2 } from "lucide-react";

const channelVideos = videos.filter((v) => v.channel === "Alex Morgan");

export default function Channel() {
    return (
        <div>

            <div className="relative h-44 bg-gradient-to-r from-orange-400 to-ember overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80"
                    alt="banner"
                    className="w-full h-full object-cover opacity-40"
                />
            </div>

            <div className="px-6 pb-6 bg-white border-b border-stone-200">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 pt-4">
                    <div className="-mt-14 relative z-10 w-24 h-24 rounded-2xl bg-ember text-white flex items-center justify-center text-3xl font-bold border-4 border-white shadow-lg shrink-0">
                        A
                    </div>
                    <div className="flex-1 min-w-0">
                        <h1 className="text-xl font-bold font-heading text-stone-900">Alex Morgan</h1>
                        <p className="text-sm text-stone-500 mt-0.5">240K subscribers · 48 videos</p>
                        <p className="text-sm text-stone-500 mt-1 line-clamp-2">
                            Traveller, storyteller, and documentary filmmaker. I go somewhere new so you can too.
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
                <div className="flex gap-6 mt-5 border-b border-stone-200 -mb-px">
                    {["Videos", "About", "Community"].map((tab, i) => (
                        <button
                            key={tab}
                            className={`pb-3 text-sm font-semibold transition border-b-2 ${i === 0
                                ? "border-ember text-ember"
                                : "border-transparent text-stone-500 hover:text-stone-800"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Videos grid */}
            <div className="px-6 py-6">
                <h2 className="font-bold text-stone-800 mb-4">Latest videos</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {(channelVideos.length ? channelVideos : videos.slice(0, 4)).map((v) => (
                        <VideoCard key={v.id} video={v} />
                    ))}
                </div>
            </div>
        </div>
    );
}
