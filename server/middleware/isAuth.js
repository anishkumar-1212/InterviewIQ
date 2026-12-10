import { jwt } from "jsonwebtoken";
const isAuth = async (req, res, next) => {
  try {
    let { token } = req.cookies;
    if (!token) {
      return res.status(400).json({
        message: "user does not have the token",
      });
    }
    const verifyToken = jwt.verify(token.process.env.JWT_SECRET); // yha se token verify karane ke bad user id mil jayega is methon ke through cause token=userid+jwtSecret se bana hai

    if (!verifyToken) {
      return res
        .status(400)
        .json({ message: "user does not have a valid token " });
    }
    req.userId = verifyToken.userId;
    next();
  } catch (error) {
    res.status(400).json({ message: `isAuth error ${error}` });
  }
};

export default isAuth;
