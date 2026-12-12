import multer from "multer";
const storage = multer.diskStorage({
  destination: function (req, res, cb) {
    cb(null, "public");
  },
  filename: function (req, res, cb) {
    const filename = Date.now() + "-" + file.origionalname;
    cb(null, filename);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
}); ///5mb limit
