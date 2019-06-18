const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    if(req.userData){
        if(req.userData.user_type==='Researcher'||req.userData.user_type==='System'){
          
          next();
        }else{
          throw new Error("You are not a researcher")

        }
    }else{
      throw new Error("You are not a researcher")
    }
    
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "You are not authenticated!" });
  }
};
