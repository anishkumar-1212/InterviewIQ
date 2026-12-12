import axios from "axios";

export const askAi = async (message) => {
  try {
    if (!message || !Array.isArray(message) || message.length === 0) {
      throw new Error("Message array is empty");
    }

    const response = await axios.post(
      "https://openrouter.ai/api/v1/responses",
      {
        model: "~openai/gpt-sol-latest",
        input: message,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPEN_ROUTER_API}`,
          "Content-Type": "application/json",
        },
      },
    );

    const content = response.data?.output
      ?.flatMap((item) => item.content || [])
      .find((item) => item.type === "output_text")?.text;

    return content;
  } catch (error) {
    console.log(
      "Error is coming from fetching AI:",
      error.response?.data || error.message,
    );
    throw error;
  }
};
