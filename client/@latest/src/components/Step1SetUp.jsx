import React, { useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import {
  FaUserTie,
  FaBriefcase,
  FaMicrophone,
  FaChartLine,
  FaFileUpload,
} from "react-icons/fa";
import { ServerUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";

function Step1SetUp({ onStart }) {
  const { userData } = useSelector((store) => store.user);
  const dispatch = useDispatch();

  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [mode, setMode] = useState("Technical");
  const [loading, setLoading] = useState(false);

  const [resumeFile, setResumeFile] = useState(null);
  const [analysing, setAnalysing] = useState(false);
  const [analysisDone, setAnalysisDone] = useState(false);

  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [resumeText, setResumeText] = useState("");

  const features = [
    {
      icon: <FaUserTie className="text-green-600 text-xl" />,
      text: "Choose Role & Experience",
    },
    {
      icon: <FaMicrophone className="text-green-600 text-xl" />,
      text: "Smart Voice Interview",
    },
    {
      icon: <FaChartLine className="text-green-600 text-xl" />,
      text: "Performance Analytics",
    },
  ];

  // STEP 1: Select and validate resume
  const handleResumeUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file");
      e.target.value = "";
      return;
    }

    setResumeFile(file);
    setAnalysisDone(false);
    setRole("");
    setExperience("");
    setProjects([]);
    setSkills([]);
    setResumeText("");
  };

  // STEP 2: Send resume to backend for analysis
  const handleAnalyzeResume = async () => {
    if (!resumeFile) {
      alert("Please upload your resume first");
      return;
    }

    const formdata = new FormData(); // form data kya se aaya ?
    formdata.append("resume", resumeFile);

    try {
      setAnalysing(true);

      const result = await axios.post(
        `${ServerUrl}/api/interview/resume`,
        formdata,
        {
          withCredentials: true,
        },
      );

      console.log("Resume analysis:", result.data);

      setRole(result.data.role || "");
      setExperience(result.data.experience || "");
      setProjects(result.data.projects || []);
      setSkills(result.data.skills || []);
      setResumeText(result.data.resumeText || "");

      setAnalysisDone(true);
    } catch (error) {
      console.log("Resume analysis error:", error);
      console.log("Backend response:", error.response?.data);
      console.log("Status:", error.response?.status);
      console.log("Request URL:", error.config?.url);
      console.log("Resume analysis error:", error);

      alert(error.response?.data?.message || "Unable to analyse resume");
    } finally {
      setAnalysing(false);
    }
  };

  // STEP 3: Start interview
  const handleStart = async () => {
    if (!role.trim() || !experience.trim()) {
      alert("Please enter your role and experience.");
      return;
    }

    try {
      setLoading(true);

      console.log({
        role,
        experience,
        mode,
        resumeText,
        projects,
        skills,
      });

      const result = await axios.post(
        `${ServerUrl}/api/interview/generate-questions`,
        
        {
          role,
          experience,
          mode,
          resumeText,
          projects,
          skills,
        },
        {
          withCredentials: true,
        },
      );

      console.log(result.data);
      console.log("First question:", result.data.questions[0]);
      console.log("Question text:", result.data.questions[0]?.question);

      if (userData) {
        dispatch(
          setUserData({
            ...userData,
            credits: result.data.creditsLeft,
          }),
        );
      }

      onStart(result.data);
    } catch (error) {
      console.log("Start interview error:", error);
      console.log("Backend response:", error.response?.data);
      console.log("Status code:", error.response?.status);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4"
    >
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden">
        {/* Left Section */}
        <motion.div
          initial={{ x: -80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="relative bg-gradient-to-br from-green-50 to-green-100 p-12 flex flex-col justify-center"
        >
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Start Your AI Interview
          </h2>

          <p className="text-gray-600 mb-10">
            Practice real interview scenarios powered by AI. Improve
            communication, technical skills, and confidence.
          </p>

          <div className="space-y-5">
            {features.map((item, index) => (
              <motion.div
                key={index}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.15 }}
                whileHover={{ scale: 1.03 }}
                className="flex items-center space-x-4 bg-white p-4 rounded-xl shadow-sm"
              >
                {item.icon}
                <span className="text-gray-700 font-medium">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Section */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Interview Setup
          </h2>

          <div className="space-y-6">
            {/* Role Input */}
            <div className="relative">
              <FaUserTie className="absolute top-4 left-4 text-gray-400" />

              <input
                type="text"
                placeholder="Enter role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>

            {/* Experience Input */}
            <div className="relative">
              <FaBriefcase className="absolute top-4 left-4 text-gray-400" />

              <input
                type="text"
                placeholder="Experience (e.g. 2 years)"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>

            {/* Interview Mode */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Interview Mode
              </label>

              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              >
                <option value="Technical">Technical</option>
                <option value="HR">HR Interview</option>
              </select>
            </div>

            {/* Resume Upload */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Upload Resume (Optional)
              </label>

              <motion.div
                whileHover={{ scale: 1.02 }}
                onClick={() => document.getElementById("resumeUpload").click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition"
              >
                <FaFileUpload className="text-4xl mx-auto text-green-600 mb-3" />

                <p className="text-gray-600 font-medium">
                  {resumeFile
                    ? resumeFile.name
                    : "Click to upload your PDF resume"}
                </p>

                <input
                  type="file"
                  id="resumeUpload"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleResumeUpload}
                />
              </motion.div>

              {resumeFile && (
                <button
                  type="button"
                  onClick={handleAnalyzeResume}
                  disabled={analysing}
                  className="mt-4 w-full bg-gray-900 text-white px-5 py-3 rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {analysing
                    ? "Analysing..."
                    : analysisDone
                      ? "Analyse Again"
                      : "Analyse Resume"}
                </button>
              )}

              {/* Projects Section */}
              {projects.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-gray-700 font-semibold mb-3">Projects</h3>

                  <ol className="list-decimal pl-6 space-y-2">
                    {projects.map((item, index) => (
                      <li key={index} className="text-gray-600">
                        {typeof item === "string" ? (
                          item
                        ) : (
                          <div>
                            <p className="font-medium text-gray-700">
                              {item.name}
                            </p>

                            {item.description && (
                              <p className="text-sm text-gray-500 mt-1">
                                {item.description}
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Skills Section */}
              {skills.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-gray-700 font-semibold mb-3">Skills</h3>

                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Start Interview */}
            <motion.button
              type="button"
              onClick={handleStart}
              disabled={
                !role.trim() || !experience.trim() || loading || analysing
              }
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition duration-300 disabled:opacity-50"
            >
              {loading ? "Starting..." : "Start Interview"}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Step1SetUp;
