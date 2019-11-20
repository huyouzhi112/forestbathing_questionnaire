const jwt = require("jsonwebtoken");
const researcherDB = require("../models/user_models/researcher")
module.exports = (req, res, next) => {
  try {
    console.log(req.userData);
    if(req.userData){
        if(req.userData.user_type==='Researcher'||req.userData.user_type==='System'){
          console.log(req.originalUrl,req.url)
          next();
        }else{
          console.log('a error not researcher')
          throw new Error("You are not a researcher")

        }
    }else{
      console.log('b error not researcher')

      throw new Error("You are not a researcher")
    }
    
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "You are not authenticated!" });
  }
};
