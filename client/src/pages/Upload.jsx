import { useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { upload } from "@imagekit/react";
import {
  UploadCloud, X, CheckCircle2, AlertCircle, ChevronDown,
  Globe, Lock, Link2, Users, Eye, Info, Image as ImageIcon,
  Captions, Film, ShieldCheck,
} from "lucide-react";

/* ─── constants ─── */
const STEPS = ["Details", "Video elements", "Checks", "Visibility"];

const CATEGORIES = [
  "Film & Animation", "Autos & Vehicles", "Music", "Pets & Animals",
  "Sports", "Travel & Events", "Gaming", "People & Blogs",
  "Comedy", "Entertainment", "News & Politics", "Howto & Style",
  "Education", "Science & Technology", "Nonprofits & Activism",
];

/* ─── tiny helpers ─── */
const fmt = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

function StepDot({ idx, current, label }) {
  const done = idx < current;
  const active = idx === current;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
          done
            ? "bg-ember border-ember text-white"
            : active
            ? "border-ember text-ember bg-white"
            : "border-stone-300 text-stone-400 bg-white"
        }`}
      >
        {done ? <CheckCircle2 size={14} /> : idx + 1}
      </div>
      <span
        className={`text-[11px] font-medium hidden sm:block ${
          active ? "text-ember" : done ? "text-stone-600" : "text-stone-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function StepLine({ done }) {
  return (
    <div className="flex-1 h-0.5 mb-4 mx-1 rounded-full bg-stone-200 overflow-hidden">
      <div className={`h-full bg-ember transition-all duration-500 ${done ? "w-full" : "w-0"}`} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   STEP 0 — DETAILS
═══════════════════════════════════════════════════════ */
function StepDetails({ form, setForm, thumbnail, setThumbnail, thumbnailRef, file }) {
  return (
    <div className="flex gap-6 h-full">
      {/* Left — form */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-5 pb-4">

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Title <span className="text-ember">*</span>
            <span className="float-right text-xs text-stone-400 font-normal">{form.title.length}/100</span>
          </label>
          <input
            type="text"
            value={form.title}
            maxLength={100}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Add a title that describes your video"
            className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Description
            <span className="float-right text-xs text-stone-400 font-normal">{form.description.length}/5000</span>
          </label>
          <textarea
            value={form.description}
            maxLength={5000}
            rows={5}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Tell viewers about your video (type @ to mention a channel)"
            className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-ember focus:ring-2 focus:ring-orange-100 transition resize-none"
          />
        </div>

        {/* Thumbnail */}
        <div>
          <p className="text-sm font-medium text-stone-700 mb-1">Thumbnail</p>
          <p className="text-xs text-stone-500 mb-3">
            Select or upload a picture that shows what's in your video. A good thumbnail stands out and draws viewers' attention.{" "}
            <a href="#" className="text-ember hover:underline">Learn more</a>
          </p>
          <div className="flex gap-3 flex-wrap">
            {thumbnail && (
              <div className="relative group w-36 h-20 rounded-lg overflow-hidden border border-stone-300">
                <img src={URL.createObjectURL(thumbnail)} alt="thumb" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setThumbnail(null); if (thumbnailRef.current) thumbnailRef.current.value = ""; }}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                >
                  <X size={11} />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-1 font-medium">
                  Custom thumbnail
                </div>
              </div>
            )}

            {/* Upload thumbnail box */}
            <label className="flex flex-col items-center justify-center w-36 h-20 rounded-lg border-2 border-dashed border-stone-300 cursor-pointer hover:border-ember hover:bg-orange-50 transition gap-1">
              <ImageIcon size={18} className="text-stone-400" />
              <span className="text-xs text-stone-500 font-medium">Upload thumbnail</span>
              <input
                type="file" accept="image/*" ref={thumbnailRef}
                onChange={(e) => { if (e.target.files[0]) setThumbnail(e.target.files[0]); }}
                className="hidden"
              />
            </label>

            {/* Auto-generated placeholder boxes */}
            {[1, 2].map((i) => (
              <div key={i} className="w-36 h-20 rounded-lg border border-stone-200 bg-stone-100 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-stone-300 transition opacity-60">
                <Film size={16} className="text-stone-400" />
                <span className="text-[10px] text-stone-400">Auto-generated {i}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Audience */}
        <div>
          <p className="text-sm font-medium text-stone-700 mb-1">Audience</p>
          <p className="text-xs text-stone-500 mb-3">
            Regardless of your location, you're legally required to comply with the Children's Online Privacy Protection Act (COPPA).{" "}
            <a href="#" className="text-ember hover:underline">What is made for kids?</a>
          </p>
          <div className="border border-stone-300 rounded-lg overflow-hidden">
            {["Yes, it's made for kids", "No, it's not made for kids"].map((opt, i) => (
              <label key={opt} className={`flex items-start gap-3 p-3.5 cursor-pointer hover:bg-stone-50 transition ${i === 0 ? "border-b border-stone-200" : ""}`}>
                <input
                  type="radio"
                  name="audience"
                  value={opt}
                  checked={form.audience === opt}
                  onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}
                  className="accent-ember mt-0.5"
                />
                <div>
                  <p className="text-sm font-medium text-stone-800">{opt}</p>
                  {i === 1 && <p className="text-xs text-stone-500 mt-0.5">I'll set this myself in Audience settings</p>}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Category</label>
          <div className="relative">
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full appearance-none border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-800 outline-none focus:border-ember focus:ring-2 focus:ring-orange-100 transition pr-9 bg-white"
            >
              <option value="">Add category</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400" />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Tags</label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            placeholder="Add tags to help viewers find your video (press Enter to add)"
            className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
          />
          <p className="text-xs text-stone-400 mt-1">Tags can be useful if content in your video is commonly misspelled.</p>
        </div>

      </div>

      {/* Right — preview */}
      <div className="w-56 shrink-0 hidden lg:flex flex-col gap-4">
        <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100 aspect-video">
          {thumbnail ? (
            <img src={URL.createObjectURL(thumbnail)} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-stone-300">
              <Film size={28} />
              <span className="text-xs">No thumbnail</span>
            </div>
          )}
        </div>
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 space-y-2 text-xs text-stone-500">
          <p className="font-semibold text-stone-700 text-xs mb-1">Video link</p>
          <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-lg px-2 py-1.5">
            <Link2 size={11} className="shrink-0 text-stone-400" />
            <span className="truncate text-[10px]">ember.app/watch/{file ? "preview" : "—"}</span>
          </div>
          <div className="pt-1 space-y-1.5 border-t border-stone-200">
            <p className="flex gap-2"><span className="text-stone-400">Filename</span><span className="text-stone-700 font-medium truncate">{file?.name ?? "—"}</span></p>
            <p className="flex gap-2"><span className="text-stone-400">Size</span><span className="text-stone-700 font-medium">{file ? fmt(file.size) : "—"}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   STEP 1 — VIDEO ELEMENTS
═══════════════════════════════════════════════════════ */
function StepElements() {
  return (
    <div className="space-y-4 overflow-y-auto pb-4">
      <p className="text-sm text-stone-500">Add cards and an end screen to your video to show related videos, websites, and calls to action.</p>

      {[
        { icon: Captions, title: "Add subtitles", desc: "Help viewers who can't watch sound-on or who want to watch in another language.", action: "Add" },
        { icon: Film, title: "Add an end screen", desc: "Promote related content at the end of your video.", action: "Add" },
        { icon: Info, title: "Add cards", desc: "Promote related content throughout your video.", action: "Add" },
      ].map(({ icon: Icon, title, desc, action }) => (
        <div key={title} className="flex items-center gap-4 border border-stone-200 rounded-xl p-4 bg-white hover:border-ember/40 transition group">
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center shrink-0 group-hover:bg-orange-50 transition">
            <Icon size={18} className="text-stone-500 group-hover:text-ember transition" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-stone-800">{title}</p>
            <p className="text-xs text-stone-500 mt-0.5">{desc}</p>
          </div>
          <button className="text-xs font-semibold text-ember border border-ember/30 px-3 py-1.5 rounded-lg hover:bg-orange-50 transition shrink-0">
            {action}
          </button>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   STEP 2 — CHECKS
═══════════════════════════════════════════════════════ */
function StepChecks({ uploadStatus, progress }) {
  const checks = [
    { label: "Copyright check", status: uploadStatus === "uploading" ? "running" : "pass" },
    { label: "Ad suitability", status: uploadStatus === "uploading" ? "running" : "pass" },
    { label: "Community guidelines", status: uploadStatus === "uploading" ? "running" : "pass" },
  ];

  return (
    <div className="space-y-5 overflow-y-auto pb-4">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-blue-500 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-700">
          Checks run as your video uploads. Some issues may take a few minutes to detect after upload finishes.
        </p>
      </div>

      {/* Upload progress */}
      <div className="border border-stone-200 rounded-xl p-4 bg-white space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-stone-800">Upload progress</p>
          <span className={`text-xs font-bold ${uploadStatus === "success" ? "text-green-600" : uploadStatus === "error" ? "text-red-500" : "text-ember"}`}>
            {uploadStatus === "success" ? "Complete" : uploadStatus === "error" ? "Failed" : uploadStatus === "uploading" ? `${progress}%` : "Waiting"}
          </span>
        </div>
        <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${uploadStatus === "success" ? "bg-green-500" : uploadStatus === "error" ? "bg-red-400" : "bg-ember"}`}
            style={{ width: `${uploadStatus === "success" ? 100 : progress}%` }}
          />
        </div>
        {uploadStatus === "success" && (
          <p className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
            <CheckCircle2 size={13} /> Video uploaded successfully
          </p>
        )}
        {uploadStatus === "error" && (
          <p className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
            <AlertCircle size={13} /> Upload failed — please go back and retry
          </p>
        )}
      </div>

      {/* Checks */}
      <div className="border border-stone-200 rounded-xl bg-white divide-y divide-stone-100">
        {checks.map(({ label, status }) => (
          <div key={label} className="flex items-center justify-between px-4 py-3">
            <p className="text-sm text-stone-700">{label}</p>
            {status === "running" ? (
              <div className="w-4 h-4 border-2 border-ember border-t-transparent rounded-full animate-spin" />
            ) : (
              <CheckCircle2 size={16} className="text-green-500" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   STEP 3 — VISIBILITY
═══════════════════════════════════════════════════════ */
const VISIBILITY_OPTIONS = [
  { value: "Public",    icon: Globe,  label: "Public",    desc: "Everyone can watch your video" },
  { value: "Unlisted",  icon: Link2,  label: "Unlisted",  desc: "Anyone with the video link can watch" },
  { value: "Private",   icon: Lock,   label: "Private",   desc: "Only you can watch your video" },
];

function StepVisibility({ form, setForm }) {
  return (
    <div className="space-y-5 overflow-y-auto pb-4">
      <div>
        <p className="text-sm font-semibold text-stone-800 mb-1">Save or publish</p>
        <p className="text-xs text-stone-500 mb-4">Make your video public, unlisted, or private.</p>

        <div className="space-y-3">
          {VISIBILITY_OPTIONS.map(({ value, icon: Icon, label, desc }) => (
            <label
              key={value}
              className={`flex items-center gap-4 border-2 rounded-xl p-4 cursor-pointer transition ${
                form.visibility === value
                  ? "border-ember bg-orange-50"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <input
                type="radio"
                name="visibility"
                value={value}
                checked={form.visibility === value}
                onChange={(e) => setForm((f) => ({ ...f, visibility: e.target.value }))}
                className="accent-ember"
              />
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${form.visibility === value ? "bg-ember text-white" : "bg-stone-100 text-stone-500"}`}>
                <Icon size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-800">{label}</p>
                <p className="text-xs text-stone-500 mt-0.5">{desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Schedule */}
      <div className="border border-stone-200 rounded-xl p-4 bg-white">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-stone-800">Schedule</p>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={form.scheduled}
              onChange={(e) => setForm((f) => ({ ...f, scheduled: e.target.checked }))}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-stone-200 peer-checked:bg-ember rounded-full transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
          </label>
        </div>
        {form.scheduled && (
          <input
            type="datetime-local"
            value={form.scheduleDate}
            onChange={(e) => setForm((f) => ({ ...f, scheduleDate: e.target.value }))}
            className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
          />
        )}
        {!form.scheduled && (
          <p className="text-xs text-stone-400">Set a date and time to publish your video automatically.</p>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
export default function Upload() {
  const navigate = useNavigate();

  /* file */
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  /* thumbnail */
  const [thumbnail, setThumbnail] = useState(null);
  const thumbnailRef = useRef(null);

  /* wizard */
  const [step, setStep] = useState(0);

  /* form */
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    audience: "No, it's not made for kids",
    visibility: "Public",
    scheduled: false,
    scheduleDate: "",
  });

  /* upload */
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("idle"); // idle|uploading|success|error

  /* ── auth ── */
  const getAuth = useCallback(async () => {
    const res = await axios.get("http://localhost:4000/api/v1/upload/uploadauth");
    if (!res.data) throw new Error("No auth data received");
    return res.data;
  }, []);

  /* ── file pick ── */
  const handleFile = (f) => {
    if (!f || !f.type.startsWith("video/")) return;
    setFile(f);
    setUploadStatus("idle");
    setProgress(0);
    if (!form.title) setForm((prev) => ({ ...prev, title: f.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ") }));
  };

  /* ── start upload when entering step 2 (Checks) ── */
  const startUpload = useCallback(async () => {
    if (!file || uploadStatus !== "idle") return;
    setUploadStatus("uploading");
    try {
      const { signature, expire, token, publicKey } = await getAuth();
      await upload({
        expire, token, signature, publicKey,
        file,
        fileName: `${Date.now()}_${file.name}`,
        onProgress: (ev) => setProgress(Math.round((ev.loaded / ev.total) * 100)),
      });
      setUploadStatus("success");
    } catch (err) {
      console.error(err);
      setUploadStatus("error");
    }
  }, [file, uploadStatus, getAuth]);

  /* ── navigation ── */
  const goNext = () => {
    if (step === 1) startUpload(); // trigger upload when entering Checks
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const handlePublish = () => {
    if (uploadStatus !== "success") return alert("Please wait for the upload to complete.");
    // navigate away or show modal
    navigate("/");
  };

  const handleClose = () => navigate("/");

  /* ════════════════════════════════════════════════════
     RENDER — PHASE 1: drop zone (no file yet)
  ════════════════════════════════════════════════════ */
  if (!file) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
          {/* header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
            <h2 className="text-base font-semibold text-stone-900">Upload videos</h2>
            <button onClick={handleClose} className="text-stone-400 hover:text-stone-700 transition">
              <X size={20} />
            </button>
          </div>

          {/* drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
            className={`flex flex-col items-center justify-center py-20 px-10 text-center transition-all ${dragging ? "bg-orange-50" : "bg-white"}`}
          >
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-5 transition-all duration-300 ${dragging ? "bg-ember scale-110" : "bg-stone-100"}`}>
              <UploadCloud size={40} className={dragging ? "text-white" : "text-stone-400"} />
            </div>
            <p className="text-base font-semibold text-stone-800 mb-1">
              {dragging ? "Drop your video here" : "Drag and drop video files to upload"}
            </p>
            <p className="text-sm text-stone-500 mb-6">
              Your videos will be private until you publish them.
            </p>
            <label className="bg-ember hover:bg-orange-600 transition text-white text-sm font-semibold px-5 py-2.5 rounded-full cursor-pointer">
              Select files
              <input
                type="file" accept="video/*" ref={fileInputRef}
                onChange={(e) => handleFile(e.target.files[0])}
                className="hidden"
              />
            </label>
            <p className="text-xs text-stone-400 mt-6">
              MP4, MOV, AVI, MKV — up to 5 GB
            </p>
          </div>

          <div className="border-t border-stone-200 px-6 py-3 text-center">
            <p className="text-xs text-stone-400">
              By submitting your videos to Ember, you acknowledge that you agree to Ember's{" "}
              <a href="#" className="text-ember hover:underline">Terms of Service</a> and{" "}
              <a href="#" className="text-ember hover:underline">Community Guidelines</a>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════════════════
     RENDER — PHASE 2: multi-step wizard
  ════════════════════════════════════════════════════ */
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl h-[90vh] shadow-2xl flex flex-col overflow-hidden">

        {/* ── Modal header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 shrink-0">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              {form.title || file.name}
            </h2>
            {/* mini upload bar in header */}
            <div className="flex items-center gap-2 mt-1">
              {uploadStatus === "uploading" && (
                <>
                  <div className="w-28 h-1 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-ember transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="text-[11px] text-stone-500">{progress}% uploaded</span>
                </>
              )}
              {uploadStatus === "success" && (
                <span className="text-[11px] text-green-600 flex items-center gap-1 font-medium">
                  <CheckCircle2 size={11} /> Upload complete
                </span>
              )}
              {uploadStatus === "error" && (
                <span className="text-[11px] text-red-500 flex items-center gap-1 font-medium">
                  <AlertCircle size={11} /> Upload failed
                </span>
              )}
              {uploadStatus === "idle" && (
                <span className="text-[11px] text-stone-400">{fmt(file.size)} · {file.type.split("/")[1].toUpperCase()}</span>
              )}
            </div>
          </div>
          <button onClick={handleClose} className="text-stone-400 hover:text-stone-700 transition ml-4">
            <X size={20} />
          </button>
        </div>

        {/* ── Step indicators ── */}
        <div className="px-10 pt-5 pb-3 shrink-0">
          <div className="flex items-center">
            {STEPS.map((label, idx) => (
              <>
                <StepDot key={label} idx={idx} current={step} label={label} />
                {idx < STEPS.length - 1 && <StepLine key={`line-${idx}`} done={idx < step} />}
              </>
            ))}
          </div>
        </div>

        {/* ── Step title ── */}
        <div className="px-6 pb-3 shrink-0 border-b border-stone-100">
          <h3 className="text-sm font-bold text-stone-700">{STEPS[step]}</h3>
        </div>

        {/* ── Step body ── */}
        <div className="flex-1 overflow-hidden px-6 py-5">
          {step === 0 && (
            <StepDetails
              form={form} setForm={setForm}
              thumbnail={thumbnail} setThumbnail={setThumbnail}
              thumbnailRef={thumbnailRef} file={file}
            />
          )}
          {step === 1 && <StepElements />}
          {step === 2 && <StepChecks uploadStatus={uploadStatus} progress={progress} />}
          {step === 3 && <StepVisibility form={form} setForm={setForm} />}
        </div>

        {/* ── Footer ── */}
        <div className="shrink-0 border-t border-stone-200 px-6 py-4 flex items-center justify-between bg-white">
          <button
            onClick={handleClose}
            className="text-sm text-stone-500 hover:text-stone-800 transition font-medium"
          >
            Save draft
          </button>

          <div className="flex items-center gap-3">
            {step > 0 && (
              <button
                onClick={goBack}
                className="px-5 py-2 rounded-full border border-stone-300 text-sm font-semibold text-stone-700 hover:bg-stone-100 transition"
              >
                Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                onClick={goNext}
                disabled={!form.title.trim()}
                className="px-6 py-2 rounded-full bg-ember text-white text-sm font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handlePublish}
                disabled={uploadStatus !== "success"}
                className="px-6 py-2 rounded-full bg-ember text-white text-sm font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadStatus === "success" ? "Publish" : uploadStatus === "uploading" ? `Uploading ${progress}%…` : "Publish"}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
