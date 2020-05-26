"use strict";

// //acceptable file types for multer
// const MIME_TYPE_MAP = {
//   "image/png": "png",
//   "image/jpeg": "jpeg",
//   "image/jpg": "jpg"
// };
//multer
const multer = require("multer");
// disk storage configures how multer stores things
// const storageMulter = multer.diskStorage({
//   //cb is where should you store it/write
//   destination: (req, file, cb) => {
//     //error checking to see if
//     const isValid = MIME_TYPE_MAP[file.mimetype];
//     let error = new Error("Invalid mimetype");
//     if (isValid) {
//       console.log(error)
//       error = null;
//     }
//     console.log('no error')
//     //null is if found error
//     //second is path relative to server.js
//     cb(error, "./uploads");
//   },
//   //giving the file name
//   filename: (req, file, cb) => {
//     //taking away white space, make all lowercase, join with dash, and
//     //will have file extension
//     const name = file.originalname
//       .toLowerCase()
//       .split(" ")
//       .join("-");
//     //getting the extension from the file through .mimetype
//     const ext = MIME_TYPE_MAP[file.mimetype];
//     //doing a call back to pass the information to multer
//     // null means no error
//     //this is a uniq
//     cb(null, name + "-" + Date.now() + "." + ext);
//   }
// });


const MIME_TYPE_MAP = {
  "image/png": "png",
  "image/jpeg": "jpeg",
  "image/jpg": "jpg"
};
const storageMulter = multer.diskStorage({
  //cb is where should you store it/write
  destination: (req, file, cb) => {
    //error checking to see if
    const isValid = MIME_TYPE_MAP[file.mimetype];
    let error = new Error("Invalid mimetype");
    if (isValid) {
      console.log(error)
      error = null;
    }
    console.log('no error')
    //null is if found error
    //second is path relative to server.js
    cb(error, "./uploads");
  },
  //giving the file name
  filename: (req, file, cb) => {
    //taking away white space, make all lowercase, join with dash, and
    //will have file extension
    console.log(file.originalname);
    let name = file.originalname
      .toLowerCase()
      .split(" ")
      .join("-");
      name= name.split(".")[0]
    //getting the extension from the file through .mimetype
    const ext = MIME_TYPE_MAP[file.mimetype];
    //doing a call back to pass the information to multer
    // null means no error
    //this is a uniq
    cb(null, name + "-" + Date.now() + "." + ext);
  }
});


// var upload =

module.exports= multer({ storage : storageMulter}).fields([{ name: 'avatar', maxCount: 1 }, { name: 'photos', maxCount: 8 }])//.single('myFile');
// Collapse
