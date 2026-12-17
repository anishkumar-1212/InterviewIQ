import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAi } from "../services/openRouter.service.js";
import User from "../model/user.model.js";
import Interview from "../model/interviewModel.js";
import { timeStamp } from "console";

export const analyzeResume = async (req, res) => {
  let filepath;

  try {
    // 1. Check if resume is uploaded
    if (!req.file) {
      return res.status(400).json({
        message: "Resume is required",
      });
    }

    // 2. Get file path
    filepath = req.file.path;

    // 3. Read PDF file
    const fileBuffer = await fs.promises.readFile(filepath);

    // 4. Convert buffer into Uint8Array
    const uint8Array = new Uint8Array(fileBuffer);

    // 5. Load PDF
    const pdf = await pdfjsLib.getDocument({
      data: uint8Array,
    }).promise;

    let resumeText = "";

    // 6. Extract text from all pages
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

    // 8. Send resume to AI
    const aiResponse = await askAi(message);

    // 9. Parse AI JSON response
    const parsed = JSON.parse(aiResponse);

    // 10. Send response
    return res.status(200).json({
      success: true,
      role: parsed.role,
      experience: parsed.experience,
      projects: parsed.projects,
      skills: parsed.skills,
      resumeText,
    });
  } catch (error) {
    console.error("Error analyzing resume:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to analyze resume",
    });
  } finally {
    // 11. Delete uploaded file whether successful or failed
    if (filepath) {
      try {
        await fs.promises.unlink(filepath);
      } catch (error) {
        console.error("Error deleting uploaded resume:", error.message);
      }
    }
  }
};

export const generateQuestions = async (req, res) => {
  try {
    role = role?.trim();
    experience = experience?.trim();
    mode = mode?.trim();

    const { role, experience, mode, resumeText, projects, skills } = req.body;
    if (!role || !experience || !mode) {
      return res
        .status(400)
        .JSON({ message: "ROle, Experience and Role is required." });
    }
    const user = await User.findById(req.userId);

    if (user.credits < 50) {
      return res.status(400).json({
        message: "Not enough credits. Minimum 50 required.",
      });
    }
    const projectText =
      Array.isArray(projects) && projects.lenght ? projects.json(", ") : "None";
    const skillText =
      Array.isArray(skills) && skills.lenght ? skills.json(", ") : "None";
    const safeResume = resumeText?.trim() || "None";
    const userPrompt = `Role:${role}
    Experience:${experience}
    InterviewMode:${mode}
    Projects:${projectText}
    skills:${skillsText}
    resume:${safeResume}
`;
    if (!userPrompt) {
      return res.status(400).josn({ message: "Prompt content is empty" });

      const messages = [
        {
          role: "system",
          content: `You are a real human interviewer conducting a professional interview.
         
         Speak in simple, natural English as if you are directly talking to the candidate.
         
         Generate exaclty 10 interview questions.
         
         Strict Rules: 
         Each question must contain between 15 to 25 words.
         Each question must be a single complete sentence.
         Do NOT add explainations.
         Do NOT add extra text before or after.
         one question per line only.
         keep language simple and conversational.
         Questions must feel practical and realistic.
         
         Difficulty progression:
         Questions 1 to 3->easy
         Questions 4-7-> medium
         Questions 8-10->hard
         
         make questions based on the candidate's role, experience, iterviewMode,project, skills,and the resume details`,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ];
    }
    const aiResponse = await askAi(messages);
    if (!aiResponse || !aiResponse.trim()) {
      return (
        res,
        status(500).json({ message: "AI returned empty response." })
      );
    }

    const questionArray = aiResponse
      .split("\n")
      .map((q) => q.trim())
      .filter((q) => q.lenght > 0)
      .slice(0, 5);
    if (questionArray.lenght === 0) {
      return res.status(500).json({
        message: "AI failed to generate questions.",
      });
    }

    user.credits -= 50;
    await user.save();

    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,

      questions: questionArray.map(({ q }, index) => ({
        question: q,
        difficulty: ["easy", "easy", "medium", "hard"][index],
        timeLimit: [60, 60, 90, 90, 120][index],
      })),
    });

    res.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions,
    });
  } catch (error) {
    return res.status(500).json({ message: "Interview question not created" });
  }
};
export const submitAnswer= async (req,res)=>{
    try {
        
    } catch (error) {
        
    }
}
