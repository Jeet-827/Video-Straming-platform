import { useEffect, useRef, useState } from "react";
import { upload } from "@imagekit/react";
import axios from "axios";
import {
  UploadCloud,
  ImagePlus,
  Eye,
  Lock,
  Link as LinkIcon,
  FileVideo,
  Check,
  Clapperboard,
  X,
} from "lucide-react";
import { useSelector } from "react-redux";

const BACKEND_URI =
  import.meta.env.VITE_BACKEND_URI || "http://localhost:4000/api/v1";

const CATEGORIES = [
  "Education",
  "Entertainment",
  "Gaming",
  "Music",
  "Technology",
  "Travel",
];

function Upload() {
  const videoRef = useRef(null);
  const imageRef = useRef(null);
  const abortRef = useRef(null);

  const [video, setVideo] = useState(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [thumbnail, setThumbnail] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [visibility, setVisibility] = useState("Public");
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [thumbnailProgress, setThumbnailProgress] = useState(0);
  const channel = useSelector((state) => state.channleReducer.ChannleData)
  const accessToken = useSelector((state) => state.userReducer.accessToken)
  const channel_id = channel?.id
  useEffect(() => {
    return () => {
      if (thumbnail) URL.revokeObjectURL(thumbnail);
    };
  }, [thumbnail]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleVideo = (file) => {
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setMessage("Please select a valid video file.");
      return;
    }

    setVideo(file);
    setVideoProgress(0);
    setVideoDuration(0);
    setMessage("");

    const tempUrl = URL.createObjectURL(file);
    const tempVideo = document.createElement("video");
    tempVideo.preload = "metadata";
    
    tempVideo.onloadedmetadata = () => {
      if (Number.isFinite(tempVideo.duration)) {
        setVideoDuration(Math.round(tempVideo.duration));
      }
      URL.revokeObjectURL(tempUrl);
    };
    tempVideo.onerror = () => {
      URL.revokeObjectURL(tempUrl);
    };
    tempVideo.src = tempUrl;
  };

  const handleThumbnail = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    setThumbnailFile(file);
    setThumbnail(URL.createObjectURL(file));
    setThumbnailProgress(0);
    setMessage("");
  };

  const getUploadAuth = async () => {
    const res = await axios.get(`${BACKEND_URI}/upload/uploadauth`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return res.data;
  };

  const uploadToImageKit = async (file, fileName, onProgress) => {
    const auth = await getUploadAuth();
    return upload({
      ...auth,
      file,
      fileName,
      onProgress: (e) => onProgress((e.loaded / e.total) * 100),
      abortSignal: abortRef.current.signal,
    });
  };

  const validate = () => {
    if (!accessToken) return "Please sign in to upload a video.";
    if (!channel_id) return "Channel not loaded yet. Please wait or log in again.";
    if (!video) return "Please select a video.";
    if (!title.trim()) return "Please enter a video title.";
    if (!category) return "Please select a category.";
    return null;
  };

  const dbPushFunction = async (e) => {
    e.preventDefault();

    const error = validate();
    if (error) {
      setMessage(error);
      return;
    }

    abortRef.current = new AbortController();
    setUploading(true);

    try {
      setMessage("Uploading video...");
      const videoRes = await uploadToImageKit(
        video,
        `${Date.now()}-${video.name}`,
        setVideoProgress
      );

      let thumbnailUrl = null;
      if (thumbnailFile) {
        setMessage("Uploading thumbnail...");
        const thumbRes = await uploadToImageKit(
          thumbnailFile,
          `${Date.now()}-thumb-${thumbnailFile.name}`,
          setThumbnailProgress
        );
        thumbnailUrl = thumbRes.url;
      }

      setMessage("Saving video...");
      await axios.post(
        `${BACKEND_URI}/upload/create`,
        {
          channel_id,
          title: title.trim(),
          description,
          category,
          visibility: visibility.toLowerCase(),
          video_url: videoRes.url,
          thumbnail: thumbnailUrl || "",
          duration: videoDuration,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      setMessage("Upload successful!");
    } catch (err) {
      console.error("Upload failed:", err.response?.data || err);

      if (err.name === "AbortError") {
        setMessage("Upload cancelled.");
      } else {
        setMessage(
          err.response?.data?.message || err.message || "Upload failed."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-stone-900">
          Upload Video
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Share your creativity with the Ember community.
        </p>
      </div>

      <form
        onSubmit={dbPushFunction}
        className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start"
      >
        <div className="xl:col-span-2 space-y-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleVideo(e.dataTransfer.files[0]);
            }}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition ${dragging
              ? "border-ember bg-orange-50"
              : "border-orange-200 bg-white hover:border-ember/60"
              }`}
          >
            <div className="flex justify-center mb-4">
              <div className="bg-orange-50 text-ember p-4 rounded-2xl">
                <UploadCloud size={36} />
              </div>
            </div>

            {video ? (
              <div className="max-w-md mx-auto">
                <div className="flex items-center justify-center gap-2 text-ember">
                  <FileVideo size={22} />
                  <span className="font-semibold text-stone-800 truncate">
                    {video.name}
                  </span>
                </div>

                <p className="text-xs text-stone-500 mt-1.5">
                  {(video.size / (1024 * 1024)).toFixed(2)} MB
                </p>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setVideo(null);
                    if (videoRef.current) videoRef.current.value = "";
                  }}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 disabled:opacity-50"
                >
                  <X size={14} />
                  Remove video
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-stone-800">
                  Drag and drop your video
                </h2>
                <p className="text-sm text-stone-500 mt-1 mb-5">
                  or select a file from your device
                </p>

                <button
                  type="button"
                  onClick={() => videoRef.current?.click()}
                  className="bg-ember hover:bg-orange-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition"
                >
                  Select Video
                </button>
              </>
            )}

            <input
              ref={videoRef}
              type="file"
              accept="video/*"
              hidden
              onChange={(e) => handleVideo(e.target.files[0])}
            />

            <p className="text-xs text-stone-400 mt-5">
              Supports MP4, MOV, AVI, and WebM
            </p>
          </div>

          {/* Video Details */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
            <h2 className="text-lg font-bold text-stone-900">Video Details</h2>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-semibold text-stone-700">
                  Video Title <span className="text-ember">*</span>
                </label>
                <span className="text-xs text-stone-400">
                  {title.length}/100
                </span>
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 100))}
                placeholder="Enter video title..."
                className="w-full border border-stone-200 bg-stone-50 rounded-xl px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-semibold text-stone-700">
                  Description
                </label>
                <span className="text-xs text-stone-400">
                  {description.length}/5000
                </span>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 5000))}
                placeholder="Write video description..."
                rows={4}
                className="w-full border border-stone-200 bg-stone-50 rounded-xl px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition resize-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-6 pt-1">
              {/* Thumbnail */}
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">
                  Thumbnail
                </label>

                <input
                  ref={imageRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => handleThumbnail(e.target.files[0])}
                />

                {thumbnail ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-stone-200 group">
                    <img
                      src={thumbnail}
                      alt="Thumbnail"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => {
                        setThumbnail("");
                        setThumbnailFile(null);
                        if (imageRef.current) imageRef.current.value = "";
                      }}
                      className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition disabled:opacity-0"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => imageRef.current?.click()}
                    className="w-full aspect-video border-2 border-dashed border-stone-200 rounded-xl flex flex-col items-center justify-center gap-2 text-stone-500 hover:border-ember hover:bg-orange-50/50 transition"
                  >
                    <ImagePlus size={26} className="text-stone-400" />
                    <span className="text-xs font-medium">
                      Upload Thumbnail
                    </span>
                  </button>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">
                  Category <span className="text-ember">*</span>
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-stone-200 bg-stone-50 rounded-xl px-4 py-2.5 text-sm text-stone-800 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
                >
                  <option value="">Select Category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="space-y-5">
          {/* Tips */}
          <div className="bg-orange-50/70 border border-orange-100 rounded-2xl p-5">
            <h2 className="font-bold text-base text-stone-900 mb-4 flex items-center gap-2">
              <Clapperboard size={18} className="text-ember" />
              Upload Tips
            </h2>

            <div className="space-y-2.5">
              {[
                "Use high-quality video",
                "Keep your title clear",
                "Add a good thumbnail",
                "Choose correct category",
              ].map((tip) => (
                <p
                  key={tip}
                  className="flex items-center gap-2 text-sm text-stone-700"
                >
                  <Check className="text-ember shrink-0" size={16} />
                  {tip}
                </p>
              ))}
            </div>
          </div>

          {/* Visibility */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5">
            <h2 className="font-bold text-base text-stone-900 mb-4 flex items-center gap-2">
              <Eye size={18} className="text-stone-600" />
              Visibility
            </h2>

            <div className="space-y-2.5">
              {[
                ["Public", Eye, "Anyone can view"],
                ["Private", Lock, "Only you can view"],
                ["Unlisted", LinkIcon, "Anyone with the link"],
              ].map(([name, Icon, detail]) => (
                <label
                  key={name}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${visibility === name
                    ? "border-ember bg-orange-50/60"
                    : "border-stone-200 hover:bg-stone-50"
                    }`}
                >
                  <input
                    type="radio"
                    name="visibility"
                    checked={visibility === name}
                    onChange={() => setVisibility(name)}
                    className="accent-ember"
                  />
                  <Icon size={16} className="text-stone-500 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-stone-800">
                      {name}
                    </p>
                    <p className="text-xs text-stone-500">{detail}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Upload Button */}
          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-ember hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
          >
            <UploadCloud size={18} />
            {uploading ? "Uploading..." : "Upload Video"}
          </button>

          {uploading && video && (
            <div className="space-y-1">
              <p className="text-xs text-stone-500">
                Video: {Math.round(videoProgress)}%
              </p>
              <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-ember transition-all"
                  style={{ width: `${videoProgress}%` }}
                />
              </div>
              {thumbnailFile && videoProgress >= 100 && (
                <>
                  <p className="text-xs text-stone-500">
                    Thumbnail: {Math.round(thumbnailProgress)}%
                  </p>
                  <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-ember transition-all"
                      style={{ width: `${thumbnailProgress}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {message && (
            <p className="bg-orange-50 border border-orange-200 text-orange-700 px-4 py-3 rounded-xl text-sm">
              {message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

export default Upload;