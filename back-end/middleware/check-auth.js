"use strict";

const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    if(!req.headers.authorization){
      req.userData={user_type:'Unauthorized'};
      next();
    }else{
      const token = req.headers.authorization.split(" ")[1];
      if (token !== 'undefined') {
        const decodedToken = jwt.verify(token, process.env.JWT_KEY);
        // console.log(decodedToken);
        req.userData = { email:decodedToken.email, userID:decodedToken.userId, user_type:decodedToken.user_type};
        if(decodedToken.researchType){
          req.userData.researchType = decodedToken.researchType
        }
        next();
      } else {
        req.userData={user_type:'Unauthorized'};
        next();
      }
    }
  } catch (error) {
    console.log("Error authenticating");
    return res.status(401).json({ message: "You are not authenticated!" });
  }
};
