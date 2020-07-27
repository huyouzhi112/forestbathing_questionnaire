const multer = require("multer");
const crypto = require("crypto")
const MIME_TYPE_MAP = {
  "image/png": "png",
  "image/jpeg": "jpeg",
  "image/jpg": "jpg",
  "video/mp4": "mp4",
  "video/quicktime" : "mov"
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isValid = MIME_TYPE_MAP[file.mimetype];
    let error = new Error("Invalid mime type");
    if (isValid) {
      error = null;
    }
    console.log(file)
    if(MIME_TYPE_MAP[file.mimetype]==='mp4' ||MIME_TYPE_MAP[file.mimetype]==='mov'  ){
      cb(error, "videos");

    }else{
      cb(error, "images");

    }
  },
  filename: (req, file, cb) => {

    // const originalName = file.originalname
      // .toLowerCase()
      // .split(" ")
      // .join("-").replace("."+MIME_TYPE_MAP[file.mimetype],"")
    const name = crypto
    .createHash("sha256")
    .update(file.originalname + Date.now()+ file.mimetype)
    .digest("hex");
    const ext = MIME_TYPE_MAP[file.mimetype];
    cb(null, name + "-" + Date.now() + "." + ext);
  }
});

module.exports = multer({ storage: storage }).single("fileUpload");
