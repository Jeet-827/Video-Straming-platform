import { useState } from "react";
import { videos, categories } from "../data/videos";
import VideoCard from "../components/VideoCard";

export default function Home() {
  const [active, setActive] = useState("All");

  const filtered =
    active === "All" ? videos : videos.filter((v) => v.category === active);

  return (
    <div className="px-6 py-6">
      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${
              active === cat
                ? "bg-ember text-white"
                : "bg-white border border-stone-200 text-stone-600 hover:border-ember hover:text-ember"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-stone-400 mt-20">No videos in this category yet.</p>
      )}
    </div>
  );
}
