const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    if(!req.headers.authorization){
      req.userData={user_type:'Unauthorized'};
      console.log('fhoidafoa')
      next();
    }else{
    const token = req.headers.authorization.split(" ")[1];
    const decodedToken = jwt.verify(token, "secret_this_should_be_longer");
    console.log(decodedToken);
    req.userData = { email:decodedToken.email, userID:decodedToken.userId, user_type:decodedToken.user_type };
    next();
    }
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "You are not authenticated!" });
  }
};
