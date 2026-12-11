import React from "react";
import { RiRobot2Fill } from "react-icons/ri";
import { GiSparkSpirit } from "react-icons/gi";
import { motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../utils/firebase";
import { ServerUrl } from "../App";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { useNavigate } from "react-router-dom";

const Auth = () => {
  const dispatch = useDispatch(); //dispatch kiss kaam aata hai ??
  const navigate = useNavigate();
  const handleGoogleAuth = async () => {
    try {
      const response = await signInWithPopup(auth, provider); // this is used to signin with the google consent popup

      const user = response.user;

      const name = user.displayName;
      const email = user.email;

      const result = await axios.post(
        ServerUrl + "/api/auth/google",
        { name, email },
        { withCredentials: true },
      );
      dispatch(setUserData(result.data));
      navigate("/");
    } catch (error) {
      console.log(error.response?.data || error.message);
      dispatch(setUserData(null));
    }
  };

  return (
    <div className="w-full flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.05 }}
        className="w-full max-w-md p-8 rounded-3xl bg-white shadow-2xl border border-gray-200"
      >
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="bg-black text-white p-2 rounded-lg">
            <RiRobot2Fill size={18} />
          </div>

          <h2 className="font-semibold text-lg">InterviewIQ.AI</h2>
        </div>

        <h1 className="text-2xl md:text-3xl font-semibold text-center leading-snug mb-4">
          Continue with{" "}
          <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full inline-flex items-center gap-2">
            <GiSparkSpirit size={20} />
            AI Smart Interview
          </span>
        </h1>

        <p className="text-gray-500 text-center text-sm md:text-base leading-relaxed mb-6">
          Sign in to Start AI-Powered mock interviews, track your progress, and
          unlock detailed performance insights.
        </p>

        <motion.button
          onClick={handleGoogleAuth}
          className="w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md"
          whileHover={{ opacity: 0.9, scale: 1.03 }}
          whileTap={{ opacity: 0.9, scale: 0.97 }}
        >
          <FcGoogle size={22} />
          Continue with Google
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Auth;
