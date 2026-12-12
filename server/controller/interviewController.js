
import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAi } from "../services/openRouter.service.js";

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

      const pageText = content.items
        .map((item) => item.str)
        .join(" ");

      resumeText += pageText + "\n";
    }

    resumeText = resumeText.replace(/\s+/g, " ").trim();

    if (!resumeText) {
      return res.status(400).json({
        message: "Could not extract text from resume",
      });
    }

    // 7. Prepare prompt for AI
    const message = [
      {
        role: "system",
        content: `Extract structured data from the resume.
        Return strictly valid JSON without markdown or code blocks.

        {
          "role": "string",
          "experience": "string",
          "projects": ["project1", "project2"],
          "skills": ["skill1", "skill2"]
        }`,
      },
      {
        role: "user",
        content: resumeText,
      },
    ];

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
