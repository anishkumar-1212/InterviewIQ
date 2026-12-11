import React from "react";
import Navbar from "../components/Navbar";
import { useSelector } from "react-redux";
import { motion } from "motion/react";
import { FaRobot, FaMicrophone } from "react-icons/fa";
import { FaClock } from "react-icons/fa6";
import { BsFileEarmarkBarGraphFill } from "react-icons/bs";
import { IoBarChartSharp } from "react-icons/io5";
import { GiLaserSparks } from "react-icons/gi";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

const Home = () => {
  const { userData } = useSelector((store) => store.user);
  const navigate = useNavigate();

  const features = [
    {
      icon: <FaRobot size={21} />,
      title: "AI-Powered Questions",
      description: "Practice with intelligent interview questions.",
    },
    {
      icon: <FaMicrophone size={21} />,
      title: "Voice Interaction",
      description: "Experience realistic interview conversations.",
    },
    {
      icon: <BsFileEarmarkBarGraphFill size={21} />,
      title: "Detailed Feedback",
      description: "Understand your strengths and weaknesses.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 py-12">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-sm font-medium px-4 py-2 rounded-full border border-green-100 mb-8">
            <GiLaserSparks size={17} />
            AI Powered Smart Interview Platform
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight">
            Welcome back,{" "}
            <span className="text-green-600">
              {userData?.name?.split(" ")[0] || "Candidate"}
            </span>
            !
          </h1>

          <p className="mt-5 text-gray-500 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Get interview-ready with AI-powered mock interviews. Practice your
            communication, improve your confidence, and take the next step in
            your career.
          </p>
        </motion.div>

        {/* Main Interview Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 relative overflow-hidden bg-white border border-gray-200 rounded-3xl shadow-sm p-8 md:p-12 text-center"
        >
          {/* Background decoration */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-100/50 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-20 w-64 h-64 bg-blue-100/40 rounded-full blur-3xl" />

          <div className="relative z-10">
            {/* Robot Icon */}
            <div className="w-20 h-20 mx-auto bg-black rounded-2xl flex items-center justify-center text-white shadow-lg mb-7">
              <FaRobot size={36} />
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              Ready to ace your next interview?
            </h2>

            <p className="text-gray-500 mt-4 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
              Start a personalized AI mock interview and experience real
              interview scenarios designed to help you perform better.
            </p>

            {/* Start Interview Button */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("/interview")}
              className="mt-9 inline-flex items-center justify-center gap-3 bg-black text-white px-9 py-4 rounded-full font-semibold shadow-lg hover:bg-gray-800 transition"
            >
              <FaMicrophone size={18} />
              Start Interview
              <span className="text-lg">→</span>
            </motion.button>

            <p className="text-xs text-gray-400 mt-4">
              Your next opportunity starts with practice.
            </p>
          </div>
        </motion.div>

        {/* Features Section */}
        <div className="mt-16">
          <div className="text-center mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">
              Everything you need to improve
            </h2>
            <p className="text-gray-500 text-sm mt-2">
              Smart tools to help you become interview-ready.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.15 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-md transition"
              >
                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-5">
                  {feature.icon}
                </div>

                <h3 className="font-semibold text-gray-900 text-lg">
                  {feature.title}
                </h3>

                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Stats / Benefits */}
        <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <FaClock className="text-green-600" />
            Practice anytime
          </div>

          <div className="flex items-center gap-2">
            <IoBarChartSharp className="text-green-600" />
            Track your progress
          </div>

          <div className="flex items-center gap-2">
            <BsFileEarmarkBarGraphFill className="text-green-600" />
            Get actionable insights
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Home;
