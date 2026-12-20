const multer = require("multer");

const storage = multer.memoryStorage();

const pdfUpload = multer({
  storage,
  limits:{fileSize:5*1024*1024,files:1},
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
});

module.exports = { pdfUpload };
