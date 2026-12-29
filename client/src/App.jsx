import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Channel from "./pages/Channel";
import Subscriptions from "./pages/Subscriptions";
import Auth from "./pages/Auth";
import ProtectRoute from "./ProtectRoute";
import { genrateAccessToken, GetChannleData } from "./api/api";
import MyChannleVideo from "./components/MyChannleVideo";
export default function App() {
  const dispatch = useDispatch();
  const accessToken = useSelector((state) => state.userReducer.accessToken);
  // const ChannleData = useSelector((state) => state.channleReducer.ChannleData)
  useEffect(() => {
    genrateAccessToken(dispatch);
  }, [dispatch]);

  useEffect(() => {
    if (!accessToken) return;

    const accessInterval = setInterval(() => {
      genrateAccessToken(dispatch);
    }, 6 * 60 * 1000);



    return () => {
      clearInterval(accessInterval);

    };
  }, [accessToken, dispatch]);


  useEffect(() => {
    if (!accessToken) return;
    GetChannleData(accessToken, dispatch);

  }, [accessToken, dispatch]);


  return (
    <div className="flex flex-col min-h-screen bg-ember-bg">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/upload" element={<ProtectRoute><Upload /></ProtectRoute>} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/channel/:id" element={<ProtectRoute><Channel /></ProtectRoute>}>
              <Route index element={<Navigate to="videos" replace />} />
              <Route path="videos" element={<MyChannleVideo />} />
              <Route path="about" element={<div className="text-sm text-stone-500">About this channel.</div>} />
              <Route path="community" element={<div className="text-sm text-stone-500">No community posts yet.</div>} />
            </Route>
            <Route path="/subscriptions" element={<Subscriptions />} />
          </Routes>
        </main>

      </div>
    </div>
  );
}
