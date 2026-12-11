import React from "react";
import { RiRobot2Fill } from "react-icons/ri";
import { FaGithub, FaLinkedinIn, FaHeart } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          {/* Logo and Description */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-black text-white p-2 rounded-lg">
                <RiRobot2Fill size={20} />
              </div>

              <h2 className="font-bold text-lg text-gray-900">
                InterviewIQ.AI
              </h2>
            </div>

            <p className="text-sm text-gray-500 leading-relaxed">
              Practice smarter, interview better. Prepare for your dream job
              with AI-powered mock interviews and personalized feedback.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Quick Links</h3>

            <ul className="space-y-3 text-sm text-gray-500">
              <li>
                <a href="/" className="hover:text-green-600 transition">
                  Home
                </a>
              </li>

              <li>
                <a
                  href="/interview"
                  className="hover:text-green-600 transition"
                >
                  Start Interview
                </a>
              </li>

              <li>
                <a href="/history" className="hover:text-green-600 transition">
                  Interview History
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">
              Connect With Us
            </h3>

            <div className="flex items-center gap-4 text-gray-500">
              <a
                href="mailto:support@interviewiq.ai"
                className="hover:text-green-600 transition"
                aria-label="Email"
              >
                <MdEmail size={22} />
              </a>

              <a
                href="https://github.com/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-green-600 transition"
                aria-label="GitHub"
              >
                <FaGithub size={20} />
              </a>

              <a
                href="https://linkedin.com/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-green-600 transition"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 mt-10 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3 text-sm text-gray-400">
            <p>
              © {new Date().getFullYear()} InterviewIQ.AI. All rights reserved.
            </p>

            <p className="flex items-center gap-1">
              Made with <FaHeart className="text-red-500 mx-1" size={12} />
              for better interviews.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
