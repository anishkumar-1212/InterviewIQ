import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "motion/react";
import { SiBitcoinsv } from "react-icons/si";
import { IoLogOutSharp } from "react-icons/io5";
import { FaUser, FaHistory } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { setUserData } from "../redux/userSlice";
import axios from "axios";
import { ServerUrl } from "../App";

function Navbar() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showCreditPopup, setCreditPopup] = useState(false);
  const [showUserPopup, setUserPopup] = useState(false);

  // Get first letter of user's name
  const firstLetter = userData?.name?.charAt(0)?.toUpperCase() || "U";

  // Logout functionality

  const handleLogout = async () => {
    try {
      await axios.get(ServerUrl + "/api/auth/logout", {
        withCredentials: true,
      });

      dispatch(setUserData(null));

      setCreditPopup(false);
      setUserPopup(false);

      navigate("/");
    } catch (error) {
      console.log("Logout failed:", error);
    }
  };

  return (
    <div className="bg-[#fefefe] flex justify-center px-4 pt-6">
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl bg-white rounded-[24px] shadow-sm border border-gray-200 px-5 md:px-8 py-4 flex justify-between items-center relative"
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <div className="bg-black text-white px-4 py-2 rounded-lg">
            <h1 className="font-bold text-lg tracking-wide">InterviewIQ.AI</h1>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Credits */}
          <div className="relative">
            <button
              onClick={() => {
                setCreditPopup(!showCreditPopup);
                setUserPopup(false);
              }}
              className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-200 transition"
            >
              <SiBitcoinsv size={19} className="text-yellow-500" />
              {userData?.credits ?? 0}
            </button>

            {showCreditPopup && (
              <div className="absolute right-0 top-12 mt-2 w-64 bg-white shadow-xl border border-gray-200 rounded-xl p-5 z-50">
                <p className="text-sm text-gray-500 mb-1">Available Credits</p>

                <div className="flex items-center gap-2 text-xl font-bold mb-3">
                  <SiBitcoinsv className="text-yellow-500" />
                  {userData?.credits ?? 0}
                </div>

                <p className="text-xs text-gray-400">
                  Credits available for your interviews.
                </p>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => {
                setUserPopup(!showUserPopup);
                setCreditPopup(false);
              }}
              className="flex items-center gap-2 rounded-full hover:bg-gray-100 p-1 pr-3 transition"
            >
              {/* First Letter Avatar */}
              <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold text-lg">
                {firstLetter}
              </div>

              <span className="hidden sm:block text-sm font-semibold text-gray-700">
                {userData?.name || "User"}
              </span>

              <span className="text-gray-400 text-xs">▼</span>
            </button>

            {/* User Dropdown */}
            {showUserPopup && (
              <div className="absolute right-0 top-12 mt-2 w-64 bg-white shadow-xl border border-gray-200 rounded-xl p-3 z-50">
                {/* User Information */}
                <div className="flex items-center gap-3 p-3 border-b border-gray-100">
                  <div className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center font-bold text-lg">
                    {firstLetter}
                  </div>

                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate">
                      {userData?.name || "User"}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {userData?.email || ""}
                    </p>
                  </div>
                </div>

                {/* Interview History */}
                <button
                  onClick={() => {
                    setUserPopup(false);
                    navigate("/history");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-3 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
                >
                  <FaHistory size={15} />
                  Interview History
                </button>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-500 hover:bg-red-50 rounded-lg transition"
                >
                  <IoLogOutSharp size={19} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Navbar;
