export default function VideoCard({ video }) {
  return (
    <div className="group cursor-pointer">

      <div className="relative aspect-video overflow-hidden rounded-lg bg-stone-200">

        <img
          src={video.image}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />

        <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
          {video.duration}
        </span>

      </div>

      <div className="flex gap-3 mt-3">

        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-700">
          {video.channel[0]}
        </div>

        <div>
          <h3 className="text-sm font-bold text-stone-800">
            {video.title}
          </h3>

          <p className="text-xs text-stone-500 mt-1">
            {video.channel}
          </p>

          <p className="text-xs text-stone-400 mt-1">
            {video.views} · {video.time}
          </p>
        </div>

      </div>
    </div>
  );
}