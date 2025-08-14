const multer = require('multer');
const path = require('path');

// File storage config
const storage = multer.diskStorage({
  destination: (req, file, done) => {
    done(null, 'public/uploads/');
  },
  filename: (req, file, done) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    done(null, uniqueName + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, done) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
  done(null, allowedTypes.includes(file.mimetype));
};

module.exports = multer({ storage, fileFilter });
