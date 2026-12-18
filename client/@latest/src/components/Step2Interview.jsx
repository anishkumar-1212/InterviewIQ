import React, { useState, useRef, useEffect } from "react";
import Cutyypie from "../assets/Cutyypie.mp4";
import Timer from "./Timer";
import { motion } from "framer-motion";
import { FaMicrophone } from "react-icons/fa";

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions = [], userName } = interviewData || {};

  const [isMicOn, setIsMicOn] = useState(true);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [answers, setAnswers] = useState([]);

  // Added states for interview introduction
  const [hasStarted, setHasStarted] = useState(false);
  const [isIntroPhase, setIsIntroPhase] = useState(true);

  const videoRef = useRef(null);
  const utteranceRef = useRef(null);
  const introTimeoutRef = useRef(null);
  const timerRef = useRef(null);

  const currentQuestion = questions[currentIndex];

  const questionText =
    typeof currentQuestion === "string"
      ? currentQuestion
      : currentQuestion?.question;

  // Play video continuously
  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    video.play().catch((error) => {
      console.log("Video autoplay error:", error);
    });
  }, []);

  // Load available voices
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const loadVoice = () => {
      const voices = window.speechSynthesis.getVoices();

      if (!voices.length) return;

      const femaleVoice = voices.find((voice) => {
        const name = voice.name.toLowerCase();

        return (
          name.includes("zira") ||
          name.includes("samantha") ||
          name.includes("susan") ||
          name.includes("karen") ||
          name.includes("female") ||
          name.includes("aria") ||
          name.includes("jenny")
        );
      });

      setSelectedVoice(femaleVoice || voices[0]);
    };

    loadVoice();

    window.speechSynthesis.addEventListener("voiceschanged", loadVoice);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoice);

      window.speechSynthesis.cancel();
    };
  }, []);

  // Speak function
  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || !selectedVoice || !text) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.voice = selectedVoice;
      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      utteranceRef.current = utterance;

      utterance.onstart = () => {
        setIsAIPlaying(true);
        setSubtitle(text);
      };

      utterance.onend = () => {
        setIsAIPlaying(false);
        setSubtitle("");
        resolve();
      };

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event.error);
        setIsAIPlaying(false);
        setSubtitle("");
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  };

  // Start interview and introduce the candidate
  const handleStartInterview = async () => {
    if (!selectedVoice || hasStarted) return;

    setHasStarted(true);
    setIsIntroPhase(true);

    const greeting = `
      Hello ${userName || "there"}!

      Welcome to your AI interview.

      I hope you are doing well today.

      I will be asking you ${questions.length} questions based on your experience and skills.

      Please take your time, understand each question, and answer confidently.

      Let's begin your interview.
    `;

    // Speak introduction
    await speakText(greeting);

    // Wait 2 seconds before starting the first question
    introTimeoutRef.current = setTimeout(() => {
      setIsIntroPhase(false);
    }, 2000);
  };

  // Speak each question when it becomes active
  useEffect(() => {
    if (!hasStarted || isIntroPhase || !questionText || !selectedVoice) {
      return;
    }

    let cancelled = false;

    const speakQuestion = async () => {
      await speakText(questionText);

      if (!cancelled) {
        setIsAIPlaying(false);
      }
    };

    speakQuestion();

    return () => {
      cancelled = true;
      window.speechSynthesis.cancel();
      setIsAIPlaying(false);
      setSubtitle("");
    };
  }, [currentIndex, selectedVoice, questionText, hasStarted, isIntroPhase]);

  // Reset timer for every question
  useEffect(() => {
    setTimeLeft(currentQuestion?.timeLimit || 60);
  }, [currentIndex]);

  // Start timer after introduction
  useEffect(() => {
    if (!hasStarted || isIntroPhase) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
    };
  }, [hasStarted, isIntroPhase, currentIndex]);

  // Save answer and move to next question
  const handleSubmit = async () => {
    if (!answer.trim() || isSubmitting || isAIPlaying) return;

    setIsSubmitting(true);

    const updatedAnswers = [
      ...answers,
      {
        question: questionText,
        answer: answer.trim(),
      },
    ];

    setAnswers(updatedAnswers);

    try {
      if (currentIndex < questions.length - 1) {
        setAnswer("");
        setCurrentIndex((prev) => prev + 1);
      } else {
        clearInterval(timerRef.current);

        await onFinish({
          interviewId,
          answers: updatedAnswers,
        });
      }
    } catch (error) {
      console.error("Error finishing interview:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(introTimeoutRef.current);

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!questions.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        No interview questions available.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-5">
      <div className="w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden">
        {/* Video Section */}
        <div className="w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200">
          <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-xl">
            <video
              ref={videoRef}
              src={Cutyypie}
              muted
              autoPlay
              loop
              playsInline
              preload="auto"
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="text-sm text-gray-600 text-center">
            {subtitle ||
              (!hasStarted
                ? "Your AI interviewer is ready..."
                : isIntroPhase
                  ? "AI is introducing the interview..."
                  : isAIPlaying
                    ? "AI is speaking..."
                    : "Your turn to answer")}
          </div>

          {/* Timer */}
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Interview Status</span>

              <span className="text-sm font-semibold text-emerald-600">
                {!hasStarted
                  ? "Ready"
                  : isIntroPhase
                    ? "Introduction"
                    : isAIPlaying
                      ? "AI Speaking"
                      : "Waiting for Answer"}
              </span>
            </div>

            <div className="h-px bg-gray-200" />

            <div className="flex justify-center">
              <Timer
                timeLeft={timeLeft}
                totalTime={currentQuestion?.timeLimit || 60}
              />
            </div>

            <div className="h-px bg-gray-200" />

            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <span className="text-2xl font-bold text-gray-800">
                  {currentIndex + 1}
                </span>
                <p className="text-sm text-gray-500">Current Question</p>
              </div>

              <div>
                <span className="text-2xl font-bold text-gray-800">
                  {questions.length}
                </span>
                <p className="text-sm text-gray-500">Total Questions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Question Section */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative">
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-600 mb-6">
            AI Smart Interview
          </h2>

          {/* Start Interview Button */}
          {!hasStarted && (
            <div className="flex justify-center mb-6">
              <button
                type="button"
                onClick={handleStartInterview}
                disabled={!selectedVoice}
                className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg disabled:opacity-50"
              >
                {selectedVoice ? "Start Interview" : "Loading AI Voice..."}
              </button>
            </div>
          )}

          <div className="relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-xs sm:text-sm text-gray-400 mb-2">
              Question {currentIndex + 1} of {questions.length}
            </p>

            <div className="text-base sm:text-lg font-semibold text-gray-800 leading-relaxed mb-6">
              {!hasStarted
                ? "Click Start Interview to begin..."
                : isIntroPhase
                  ? "AI is introducing the interview..."
                  : questionText || "Question not available"}
            </div>

            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              rows={6}
              disabled={!hasStarted || isIntroPhase}
              className="w-full bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800 disabled:opacity-50"
            />

            <div className="flex items-center gap-4 mt-6">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMicOn((prev) => !prev)}
                className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full ${
                  isMicOn ? "bg-black" : "bg-gray-400"
                } text-white shadow-lg`}
                title="Microphone toggle (speech recognition not connected)"
              >
                <FaMicrophone size={20} />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={
                  !hasStarted ||
                  isIntroPhase ||
                  isSubmitting ||
                  isAIPlaying ||
                  !answer.trim()
                }
                onClick={handleSubmit}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:opacity-50"
              >
                {isSubmitting
                  ? "Processing..."
                  : currentIndex === questions.length - 1
                    ? "Finish Interview"
                    : "Next Question"}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Step2Interview;
