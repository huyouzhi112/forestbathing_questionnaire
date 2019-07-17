const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    console.log(req.userData);
    if(req.userData){
        if(req.userData.user_type==='Researcher'||req.userData.user_type==='System'){
          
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
