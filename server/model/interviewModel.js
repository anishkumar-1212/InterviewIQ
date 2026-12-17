import mongoose from "mongoose";

const questionsSchema = new mongoose.Schema({
  questions: String,
  difficulty: String,
  timeLimit: Number,
  answer: String,
  feedback: String,
  score: {
    type: Number,
    default: 0,
  },
  confidence: { type: Number, default: 0 },
  communication: { type: Number, default: 0 },
  correctness: { type: Number, default: 0 },
});

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    experience: {
      type: String,
      required: true,
    },
    mode: {
      type: String,
      enum: ["HR", "Technical"],
      required: true,
    },
    resumeText: {
      type: String,
    },
    questions: [questionsSchema],
    finalScore: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Incompleted", "Completed"],
      default: "Incompleted",
    },

    evaluation: {
      scores: {
        technicalAccuracy: Number,
        relevance: Number,
        clarity: Number,
        depth: Number,
        communication: Number,
        practicalKnowledge: Number,
      },
      averageScore: Number,
      strengths: [String],
      improvements: [String],
      idealAnswer: String,
      verdict: {
        type: String,
        enum: ["Excellent", "Good", "Average", "Needs Improvement"],
      },
    },
  },

  { timestamps: true },
);

const Interview = mongoose.model("Interview", interviewSchema); //model create krte hai aise uppar to schema bana hai

export default Interview;
