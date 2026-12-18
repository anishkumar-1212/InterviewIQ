import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAi } from "../services/openRouter.service.js";
import User from "../model/user.model.js";
import Interview from "../model/interviewModel.js";

// ==========================================
// 1. ANALYZE RESUME
// ==========================================

export const analyzeResume = async (req, res) => {
  let filepath;

  try {
    // Check if resume is uploaded
    if (!req.file) {
      return res.status(400).json({
        message: "Resume is required",
      });
    }

    // Get file path
    filepath = req.file.path;
    console.log("MULTER FILE:", req.file);
    console.log("FILEPATH USED:", filepath);

    // Read PDF file
    const fileBuffer = await fs.promises.readFile(filepath);
    const uint8Array = new Uint8Array(fileBuffer); //Binary formate me torna..

    // Load PDF
    const pdf = await pdfjsLib.getDocument({
      data: uint8Array,
    }).promise;

    let resumeText = "";

    // Extract text from all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();

      const pageText = content.items.map((item) => item.str).join(" ");

      resumeText += pageText + "\n";
    }

    resumeText = resumeText.replace(/\s+/g, " ").trim();

    if (!resumeText) {
      return res.status(400).json({
        message: "Could not extract text from resume",
      });
    }

    // Prepare AI messages
    const messages = [
      {
        role: "system",
        content: `You are an expert resume analyzer.

Analyze the candidate's resume and return ONLY valid JSON.

Return this exact structure:

{
  "role": "Most suitable professional role",
  "experience": "Fresher or relevant experience level",
  "projects": ["Project 1", "Project 2"],
  "skills": ["Skill 1", "Skill 2"]
}

Extract projects and skills from the actual resume.
Do not invent candidate information.
Do not include Markdown fences or additional text.`,
      },
      {
        role: "user",
        content: `Analyze this resume:\n\n${resumeText}`,
      },
    ];

    // Send resume to AI
    const aiResponse = await askAi(messages);

    if (!aiResponse || !aiResponse.trim()) {
      return res.status(500).json({
        message: "AI returned an empty response.",
      });
    }

    // Parse AI JSON response
    const parsed = JSON.parse(aiResponse);

    // Send response
    return res.status(200).json({
      success: true,
      role: parsed.role || "",
      experience: parsed.experience || "",
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      resumeText,
    });
  } catch (error) {
    console.error("Error analyzing resume:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to analyze resume",
    });
  } finally {
    // Delete uploaded file whether successful or failed
    if (filepath) {
      try {
        await fs.promises.unlink(filepath);
      } catch (error) {
        console.error("Error deleting uploaded resume:", error.message);
      }
    }
  }
};

// ==========================================
// 2. GENERATE INTERVIEW QUESTIONS
// ==========================================

export const generateQuestions = async (req, res) => {
  try {
    const { role, experience, mode, resumeText, projects, skills } = req.body;

    // Validate required fields
    if (!role?.trim() || !experience?.trim() || !mode?.trim()) {
      return res.status(400).json({
        message: "Role, Experience and Mode are required.",
      });
    }

    // Find user
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Check credits
    if (user.credits < 50) {
      return res.status(400).json({
        message: "Not enough credits. Minimum 50 required.",
      });
    }

    // Prepare project and skill information
    const projectText =
      Array.isArray(projects) && projects.length > 0
        ? JSON.stringify(projects)
        : "None";

    const skillText =
      Array.isArray(skills) && skills.length > 0 ? skills.join(", ") : "None";

    const safeResume =
      typeof resumeText === "string" ? resumeText.trim() : "None";

    // Prepare user prompt
    const userPrompt = `Role: ${role.trim()}
    Experience: ${experience.trim()}
    Interview Mode: ${mode.trim()}
    Projects: ${projectText}
    Skills: ${skillText}
    Resume: ${safeResume}`;

    if (!userPrompt.trim()) {
      return res.status(400).json({
        message: "Prompt content is empty.",
      });
    }

    // Prepare AI messages
    const messages = [
      {
        role: "system",
        content: `You are a real human interviewer conducting a professional interview.

Speak in simple, natural English as if you are directly talking to the candidate.

Generate exactly 5 interview questions.

Strict Rules:
Each question must contain between 15 to 25 words.
Each question must be a single complete sentence.
Do NOT add explanations.
Do NOT add extra text before or after.
One question per line only.
Keep language simple and conversational.
Questions must feel practical and realistic.

Difficulty progression:
Questions 1 to 2 -> easy
Question 3 -> medium
Questions 4 to 5 -> hard

Make questions based on the candidate's role, experience, interview mode, projects, skills, and resume details.`,
      },
      {
        // ye hmlog kya diye hai
        role: "user",
        content: userPrompt,
      },
    ];

    // Get AI response
    const aiResponse = await askAi(messages);

    if (!aiResponse || !aiResponse.trim()) {
      return res.status(500).json({
        message: "AI returned empty response.",
      });
    }

    // Convert AI response into question array
    const questionArray = aiResponse
      .split("\n")
      .map((q) => q.trim())
      .filter((q) => q.length > 0)
      .slice(0, 5);

    if (questionArray.length === 0) {
      return res.status(500).json({
        message: "AI failed to generate questions.",
      });
    }

    // Deduct credits
    user.credits -= 50;
    await user.save();

    // Create interview
    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,
      status: "Incompleted",

      questions: questionArray.map((q, index) => ({
        question: q,
        difficulty: ["easy", "easy", "medium", "hard", "hard"][index],
        timeLimit: [60, 60, 90, 90, 120][index],
      })),
    });

    console.log(
      "Saved questions:",
      JSON.stringify(interview.questions, null, 2),
    );

    return res.status(200).json({
      success: true,
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions,
    });
  } catch (error) {
    console.error("Generate questions error:", error);

    return res.status(500).json({
      message: "Interview question not created",
    });
  }
};

// ==========================================
// 3. SUBMIT AND EVALUATE ANSWER
// ==========================================

export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeTaken } = req.body;

    // Find interview belonging to current user
    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found.",
      });
    }

    // Validate question index
    if (
      !Number.isInteger(Number(questionIndex)) ||
      Number(questionIndex) < 0 ||
      Number(questionIndex) >= interview.questions.length
    ) {
      return res.status(400).json({
        message: "Invalid question index.",
      });
    }

    const question = interview.questions[Number(questionIndex)];

    // Check empty answer
    if (typeof answer !== "string" || !answer.trim()) {
      question.score = 0;
      question.feedback = "You did not submit an answer.";
      question.answer = "";

      await interview.save();

      return res.status(200).json({
        success: true,
        score: 0,
        feedback: question.feedback,
      });
    }

    // Check time limit
    if (Number(timeTaken) > question.timeLimit) {
      question.score = 0;
      question.feedback = "Time limit exceeded. Your answer was not evaluated.";
      question.answer = answer;

      await interview.save();

      return res.status(200).json({
        success: true,
        score: 0,
        feedback: question.feedback,
      });
    }

    const evaluationSystemPrompt = `
You are an experienced technical interviewer evaluating a candidate's interview answer.

Your personality:
- You sound like a real human interviewer.
- You are professional, constructive, and unbiased.
- Your feedback should feel natural and personalized.
- Never sound robotic or overly enthusiastic.
- Never give generic feedback.
- Do not unnecessarily praise weak answers.

Your task is to evaluate the candidate's answer against the interview question.

Evaluate these six parameters, each out of 10:

1. technicalAccuracy:
   Technical correctness and understanding.

2. relevance:
   How directly the answer addresses the question.

3. clarity:
   How clearly the candidate explains their thoughts.

4. depth:
   Whether the answer demonstrates sufficient understanding.

5. communication:
   Structure, confidence, and quality of explanation.
   Do not penalize minor grammar mistakes excessively.

6. practicalKnowledge:
   Ability to connect concepts with practical applications,
   examples, or real-world scenarios.

Scoring rules:
- 0-2: Very poor or completely incorrect.
- 3-4: Significant gaps in understanding.
- 5-6: Average answer with some understanding.
- 7-8: Good answer with minor gaps.
- 9-10: Excellent, accurate, and comprehensive answer.

Important evaluation rules:
- Judge the actual content, not the length of the answer.
- Do not reward unnecessary jargon.
- Do not assume knowledge that the candidate did not demonstrate.
- Accept technically equivalent explanations.
- Do not penalize an answer simply because it uses different wording.
- If the answer is irrelevant, score accordingly.
- If the answer is empty, do not evaluate it.
- Never invent facts about the candidate.

Feedback requirements:
- Give specific feedback based on what the candidate actually said.
- Mention at least one strength when applicable.
- Identify the most important missing concept or improvement.
- Give a practical suggestion for improving the answer.
- Provide an example of a stronger answer where appropriate.

Return ONLY valid JSON in this exact structure:

{
  "scores": {
    "technicalAccuracy": 0,
    "relevance": 0,
    "clarity": 0,
    "depth": 0,
    "communication": 0,
    "practicalKnowledge": 0
  },
  "averageScore": 0,
  "feedback": "Natural, personalized interviewer feedback.",
  "strengths": ["Specific strength"],
  "improvements": ["Specific improvement"],
  "idealAnswer": "A concise example of a technically correct and natural answer.",
  "verdict": "Excellent | Good | Average | Needs Improvement"
}

The averageScore MUST be calculated as the arithmetic mean
of all six scores, rounded to two decimal places.

Do not include Markdown fences or additional text.
`;

    // Prepare AI messages
    const messages = [
      {
        role: "system",
        content: evaluationSystemPrompt,
      },
      {
        role: "user",
        content: `
Interview Role: ${interview.role}
Experience Level: ${interview.experience}
Interview Mode: ${interview.mode}

Question:
${question.question}

Candidate's Answer:
${answer}

Evaluate this answer based on the provided evaluation criteria.
`,
      },
    ];

    // Get AI evaluation
    const aiResponse = await askAi(messages);

    if (!aiResponse || !aiResponse.trim()) {
      return res.status(500).json({
        message: "AI returned an empty evaluation.",
      });
    }

    // Parse AI response
    const evaluation = JSON.parse(aiResponse);

    // Validate scores
    if (!evaluation.scores || typeof evaluation.scores !== "object") {
      throw new Error("Invalid AI evaluation scores.");
    }

    const scoreValues = Object.values(evaluation.scores);

    if (
      scoreValues.length !== 6 ||
      scoreValues.some(
        (score) =>
          typeof score !== "number" ||
          !Number.isFinite(score) ||
          score < 0 ||
          score > 10,
      )
    ) {
      throw new Error("Invalid AI evaluation scores.");
    }

    // Calculate average score on backend
    const averageScore = Number(
      (
        scoreValues.reduce((sum, score) => sum + score, 0) / scoreValues.length
      ).toFixed(2),
    );

    // Save evaluation
    question.answer = answer;
    question.score = averageScore;
    question.feedback = evaluation.feedback;

    question.evaluation = {
      scores: evaluation.scores,
      averageScore,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      idealAnswer: evaluation.idealAnswer,
      verdict: evaluation.verdict,
    };

    await interview.save();

    // Return evaluation
    return res.status(200).json({
      success: true,
      feedback: evaluation.feedback,
    });
  } catch (error) {
    console.error("Answer evaluation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to evaluate answer.",
    });
  }
};

// ==========================================
// 4. FINISH INTERVIEW
// ==========================================

export const finishInterview = async (req, res) => {
  try {
    const { interviewId } = req.body;

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId,
    });

    if (!interview) {
      return res.status(400).json({
        message: "Failed to find Interview.",
      });
    }

    const totalQuestions = interview.questions.length;

    let totalScore = 0;
    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalScore += q.score || 0;
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });

    const finalScore = totalQuestions ? totalScore / totalQuestions : 0;

    const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0;

    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

    // Update interview status and final score
    interview.finalScore = finalScore;
    interview.status = "completed";

    await interview.save();

    return res.status(200).json({
      success: true,
      finalScore: Number(finalScore.toFixed(1)),
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),

      questionWiseScore: interview.questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    });
  } catch (error) {
    console.error("Finish interview error:", error);

    return res.status(500).json({
      message: `Failed to finish the interview: ${error.message}`,
    });
  }
};
