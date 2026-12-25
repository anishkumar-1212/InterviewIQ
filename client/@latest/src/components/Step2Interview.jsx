import React, { useState, useRef, useEffect } from "react";
import Cutyypie from "../assets/Cutyypie.mp4";
import Timer from "./Timer";
import { motion } from "framer-motion";
import { FaMicrophone } from "react-icons/fa";

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions = [], userName } = interviewData || {};

  const [isMicOn, setIsMicOn] = useState(false);
  const [micEnabledByUser, setMicEnabledByUser] = useState(true);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [answers, setAnswers] = useState([]);

  const [hasStarted, setHasStarted] = useState(false);
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isVoiceReady, setIsVoiceReady] = useState(false);

  const videoRef = useRef(null);
  const utteranceRef = useRef(null);
  const introTimeoutRef = useRef(null);
  const timerRef = useRef(null);

  // Microphone refs
  const recognitionRef = useRef(null);
  const recognitionActiveRef = useRef(false);
  const micPreferenceRef = useRef(true);
  const aiSpeakingRef = useRef(false);
  const restartTimeoutRef = useRef(null);
  const processedResultsRef = useRef(new Set());
  const sessionIdRef = useRef(0);
  const submissionLockRef = useRef(false);

  const currentQuestion = questions[currentIndex];

  const questionText =
    typeof currentQuestion === "string"
      ? currentQuestion
      : currentQuestion?.question;

  // ---------------- LOAD AI VOICE ----------------

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setIsVoiceReady(true);
      return;
    }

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
      setIsVoiceReady(true);
    };

    loadVoice();

    window.speechSynthesis.addEventListener("voiceschanged", loadVoice);

    const voiceTimeout = setTimeout(() => {
      setIsVoiceReady(true);
    }, 1500);

    return () => {
      clearTimeout(voiceTimeout);
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoice);
      window.speechSynthesis.cancel();
    };
  }, []);

  // ---------------- MICROPHONE FUNCTIONS ----------------

  const stopMic = () => {
    clearTimeout(restartTimeoutRef.current);

    if (recognitionRef.current && recognitionActiveRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.log("Microphone stop:", error);
      }
    }

    recognitionActiveRef.current = false;
    setIsMicOn(false);
  };

  const startMic = () => {
    if (
      !recognitionRef.current ||
      !micPreferenceRef.current ||
      aiSpeakingRef.current ||
      submissionLockRef.current ||
      recognitionActiveRef.current
    ) {
      return;
    }

    try {
      processedResultsRef.current.clear();
      sessionIdRef.current += 1;

      recognitionActiveRef.current = true;
      recognitionRef.current.start();

      setIsMicOn(true);
    } catch (error) {
      recognitionActiveRef.current = false;
      setIsMicOn(false);
      console.log("Microphone start:", error);
    }
  };

  // Initialize speech recognition only once
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech Recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      recognitionActiveRef.current = true;
      setIsMicOn(true);
    };

    recognition.onresult = (event) => {
      const sessionId = sessionIdRef.current;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];

        if (!result.isFinal) continue;

        const resultKey = `${sessionId}-${i}`;

        if (processedResultsRef.current.has(resultKey)) continue;

        processedResultsRef.current.add(resultKey);

        const transcript = result[0].transcript.trim();

        if (transcript) {
          setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);

      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        micPreferenceRef.current = false;
        setMicEnabledByUser(false);
        setIsMicOn(false);
      }
    };

    recognition.onend = () => {
      recognitionActiveRef.current = false;
      setIsMicOn(false);

      // Automatically restart recognition if the user wants the mic ON.
      if (
        micPreferenceRef.current &&
        !aiSpeakingRef.current &&
        !submissionLockRef.current
      ) {
        clearTimeout(restartTimeoutRef.current);

        restartTimeoutRef.current = setTimeout(() => {
          startMic();
        }, 400);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      clearTimeout(restartTimeoutRef.current);

      recognitionActiveRef.current = false;

      try {
        recognition.stop();
      } catch (error) {
        // Recognition may already be stopped.
      }

      recognitionRef.current = null;
    };
  }, []);

  // Manual microphone toggle
  const handleMicToggle = () => {
    const newPreference = !micPreferenceRef.current;

    micPreferenceRef.current = newPreference;
    setMicEnabledByUser(newPreference);

    if (newPreference) {
      startMic();
    } else {
      stopMic();
    }
  };

  // ---------------- AI SPEECH ----------------

  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || !text) {
        resolve();
        return;
      }

      // Stop microphone while AI is speaking.
      aiSpeakingRef.current = true;
      stopMic();

      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();

      const humanText = text.replace(/,/g, ",...").replace(/\./g, ". ...");
      const utterance = new SpeechSynthesisUtterance(humanText);

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      utteranceRef.current = utterance;

      utterance.onstart = () => {
        setIsAIPlaying(true);
        setSubtitle(text);
        videoRef.current?.play();
      };

      const finishSpeech = () => {
        aiSpeakingRef.current = false;
        setIsAIPlaying(false);

        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }

        setSubtitle("");

        // Resume mic automatically after AI finishes.
        if (micPreferenceRef.current) {
          setTimeout(() => {
            startMic();
          }, 500);
        }

        resolve();
      };

      utterance.onend = finishSpeech;

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event.error);
        finishSpeech();
      };

      setSubtitle(text);

      window.speechSynthesis.speak(utterance);
    });
  };

  // ---------------- START INTERVIEW ----------------

  const handleStartInterview = async () => {
    if (hasStarted) return;

    setHasStarted(true);
    setIsIntroPhase(true);

    const greeting = `
      Hello ${userName || "there"}!

      Welcome to your AI interview.

      I hope you are feeling confident today.

      I will be asking you ${questions.length} questions based on your experience and skills.

      Please take your time, understand each question, and answer confidently.

      Let's begin your interview.
    `;

    await speakText(greeting);

    introTimeoutRef.current = setTimeout(() => {
      setIsIntroPhase(false);
    }, 2000);
  };

  // Automatically start introduction when voices are ready.
  useEffect(() => {
    if (isVoiceReady && !hasStarted) {
      handleStartInterview();
    }
  }, [isVoiceReady, hasStarted]);

  // ---------------- SPEAK EACH QUESTION ----------------

  useEffect(() => {
    if (!hasStarted || isIntroPhase || !questionText) return;

    let cancelled = false;

    const speakQuestion = async () => {
      await speakText(questionText);

      if (!cancelled && micPreferenceRef.current) {
        startMic();
      }
    };

    speakQuestion();

    return () => {
      cancelled = true;
    };
  }, [currentIndex, selectedVoice, questionText, hasStarted, isIntroPhase]);

  // ---------------- VIDEO ----------------

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    video.play().catch((error) => {
      console.log("Video autoplay error:", error);
    });
  }, [isIntroPhase]);

  // ---------------- TIMER ----------------

  useEffect(() => {
    setTimeLeft(currentQuestion?.timeLimit || 60);
  }, [currentIndex]);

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

    return () => clearInterval(timerRef.current);
  }, [hasStarted, isIntroPhase, currentIndex]);

  // ---------------- SUBMIT ANSWER ----------------

  const handleSubmit = async () => {
    if (isSubmitting || isAIPlaying || submissionLockRef.current) return;

    submissionLockRef.current = true;
    setIsSubmitting(true);

    // Pause recognition without changing the user's mic preference.
    stopMic();

    const updatedAnswers = [
      ...answers,
      {
        question: questionText,
        answer: answer.trim() || "Not Answered",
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
      submissionLockRef.current = false;
      setIsSubmitting(false);

      // Next question's AI speech effect will manage mic restart.
      if (currentIndex === questions.length - 1 && micPreferenceRef.current) {
        startMic();
      }
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(introTimeoutRef.current);
      clearTimeout(restartTimeoutRef.current);

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      try {
        recognitionRef.current?.stop();
      } catch (error) {
        // Ignore cleanup errors.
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-5">
      {/* INTRODUCTION SCREEN */}
      {isIntroPhase ? (
        <div className="w-full max-w-9xl min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col items-center justify-center p-6 sm:p-10 text-center">
          <div className="mb-8">
            <span className="text-sm font-semibold tracking-widest uppercase text-emerald-600">
              AI Smart Interview
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mt-4 mb-4">
              Welcome, {userName || "Candidate"}!
            </h1>

            <p className="text-gray-600 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
              Your interview is about to begin. Our AI interviewer will guide
              you through {questions.length} questions based on your experience
              and skills.
            </p>

            <p className="text-emerald-700 font-medium mt-4">
              Please relax, be confident, and give your best answers.
            </p>
          </div>

          <div className="w-full max-w-md rounded-3xl overflow-hidden shadow-xl border border-emerald-100">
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

          <div className="mt-6 space-y-2">
            <p className="text-sm font-semibold text-emerald-600">
              {isAIPlaying
                ? "AI interviewer is introducing you..."
                : "Preparing your interview..."}
            </p>

            <p className="text-sm text-gray-500">
              {subtitle ||
                "Please wait while your introduction is in progress."}
            </p>
          </div>

          <div className="mt-8 flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Your interview will begin automatically
          </div>
        </div>
      ) : (
        /* QUESTION SCREEN */
        <div className="w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden">
          {/* VIDEO SECTION */}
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
                (isAIPlaying ? "AI is speaking..." : "Your turn to answer")}
            </div>

            {/* TIMER */}
            <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Interview Status</span>

                <span className="text-sm font-semibold text-emerald-600">
                  {isAIPlaying
                    ? "AI Speaking"
                    : isMicOn
                      ? "Listening..."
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

          {/* QUESTION SECTION */}
          <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative">
            <h2 className="text-xl sm:text-2xl font-bold text-emerald-600 mb-6">
              AI Smart Interview
            </h2>

            <div className="relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs sm:text-sm text-gray-400 mb-2">
                Question {currentIndex + 1} of {questions.length}
              </p>

              <div className="text-base sm:text-lg font-semibold text-gray-800 leading-relaxed mb-6">
                {questionText || "Question not available"}
              </div>

              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Speak your answer or type here..."
                rows={6}
                disabled={isAIPlaying || !hasStarted}
                className="w-full bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800 disabled:opacity-50"
              />

              <div className="flex items-center gap-4 mt-6">
                {/* MICROPHONE TOGGLE */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={handleMicToggle}
                  disabled={!hasStarted}
                  className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full ${
                    micEnabledByUser ? "bg-emerald-600" : "bg-gray-400"
                  } text-white shadow-lg disabled:opacity-50`}
                  title={
                    micEnabledByUser
                      ? "Turn microphone OFF"
                      : "Turn microphone ON"
                  }
                >
                  <FaMicrophone size={20} />
                </motion.button>

                <span className="text-sm text-gray-500">
                  {micEnabledByUser ? "Microphone ON" : "Microphone OFF"}
                </span>

                {/* NEXT / FINISH */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  disabled={isSubmitting || isAIPlaying}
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
      )}
    </div>
  );
}

export default Step2Interview;
