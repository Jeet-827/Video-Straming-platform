import { videos } from "../data/videos";
import VideoCard from "../components/VideoCard";

const channels = [
  { name: "Alex Morgan",  avatar: "A", subscribers: "240K", videos: 48 },
  { name: "TechNomad",   avatar: "T", subscribers: "180K", videos: 92 },
  { name: "Wanderlust+", avatar: "W", subscribers: "95K",  videos: 31 },
  { name: "CineWorld",   avatar: "C", subscribers: "510K", videos: 65 },
];

export default function Subscriptions() {
  return (
    <div className="px-6 py-6">

      <div className="mb-6">
        <h1 className="text-2xl font-bold font-heading text-stone-900">Your corner of Ember</h1>
        <p className="text-sm text-stone-500 mt-1">Channels and videos from people you follow</p>
      </div>

      {/* Channels row */}
      <section className="mb-8">
        <h2 className="font-semibold text-stone-700 mb-4">Latest from</h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {channels.map((ch) => (
            <div
              key={ch.name}
              className="flex flex-col items-center gap-2 cursor-pointer group shrink-0"
            >
              <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-700 font-bold text-xl flex items-center justify-center group-hover:bg-ember group-hover:text-white transition shadow">
                {ch.avatar}
              </div>
              <p className="text-xs font-medium text-stone-700 text-center w-16 truncate">{ch.name}</p>
              <p className="text-xs text-stone-400">{ch.subscribers}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest videos */}
      <section>
        <h2 className="font-semibold text-stone-700 mb-4">Latest videos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      </section>

    </div>
  );
}
