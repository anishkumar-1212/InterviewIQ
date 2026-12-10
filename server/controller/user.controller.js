import User from "../model/user.model.js";

export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({
        message: "user does not found",
      });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: `failed to get the currentuser ${error}` });
  }
};
