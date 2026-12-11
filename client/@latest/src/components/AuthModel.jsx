
import React from "react";
import { motion } from "motion/react";
import Auth from "../pages/Auth";

const AuthModel = () => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center px-4">

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <Auth />
      </motion.div>

    </div>
  );
};

export default AuthModel;
