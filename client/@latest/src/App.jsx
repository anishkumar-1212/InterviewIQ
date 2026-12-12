import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import AuthModel from "./components/AuthModel";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "./redux/userSlice";
import InterviewPage from "./pages/InterviewPage";

export const ServerUrl =
  import.meta.env.VITE_API_URL || "http://localhost:8080";

function App() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", {
          withCredentials: true,
        });

        dispatch(setUserData(result.data));
      } catch (error) {
        console.log("Status:", error.response?.status);
        console.log("Backend response:", error.response?.data);

        dispatch(setUserData(null));
      } finally {
        setCheckingAuth(false);
      }
    };

    getUser();
  }, [dispatch]);

  // Wait until authentication check finishes
  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/" element={<Auth />} /> */}
        <Route path="/interview" element={<InterviewPage />} />
      </Routes>

      {/* Show Auth Modal only when user is not logged in */}
      {!userData && <AuthModel />}
    </>
  );
}

export default App;
