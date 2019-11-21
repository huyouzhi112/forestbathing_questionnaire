const jwt = require("jsonwebtoken");
const researcherDB = require("../models/user_models/researcher")
module.exports = (req, res, next) => {
  try {
    console.log(req.userData);
    if (req.userData) {
      if (req.userData.user_type === 'Researcher' || req.userData.user_type === 'System') {
        console.log('includes', req.url.includes('japan'), req.url)
        if (req.url.includes('japan')) {
          if (req.userData.researchType == "japan") {

            next();
          } else {
            throw new Error("You are not a japan researcher")

          }
        }

        if (req.url.includes('chinarural')) {
          if (req.userData.researchType == "chinarural") {
            next()

          } else {
            throw new Error("You are not a china researcher")


          }/* else if(req.url.includes('fmri')&&req.userData.researchType=="fmri"){

          }
          } */
          console.log(req.originalUrl, req.url)
          next();
        } else {
          console.log('a error not researcher')
          throw new Error("You are not a researcher")

        }
      } else {
        console.log('b error not researcher')

        throw new Error("You are not a researcher")
      }

    } catch (error) {
      console.log(error);
      return res.status(401).json({ message: "You are not authenticated!" });
    }
  };
