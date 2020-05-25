"use strict";

const jwt = require("jsonwebtoken");
const researcherDB = require("../models/user_models/researcher")
module.exports = (req, res, next) => {
  try {
    console.log(req.userData);
    if (req.userData) {
      if (req.userData.user_type === 'Researcher' || req.userData.user_type === 'System') {
        if (req.url.includes('japan')) {
          if (req.userData.researchType == "japan") {

            return next();
          } else {
            throw new Error("You are not a japan researcher")

          }
        }

        else if (req.url.includes('chinarural')) {
          if (req.userData.researchType == "china") {
            return next()

          } else {
            throw new Error("You are not a china researcher")


          }
        } else if (req.url.includes('newbrunswick')) {
          if (req.userData.researchType == "newbrunswick") {
            return next()

          } else {
            throw new Error("You are not a newbrunswick researcher")


          }
        }else if (req.url.includes('psy100')) {
          if (req.userData.researchType == "psy100") {
            return next()

          } else {
            throw new Error("You are not a psy100 researcher")


          }
        } else if (req.url.includes('fmri')) {
          if (req.userData.researchType == "fmri") {
            return next()

          } else {
            throw new Error("You are not a fmri researcher")


          }
        } else if (req.url.includes('agewell')) {
          if (req.userData.researchType == "agewell") {
            return next()

          } else {
            throw new Error("You are not a agewell researcher")


          }
        } else if (req.url.includes('idadults')) {
          if (req.userData.researchType == "idadults") {
            return next()

          } else {
            throw new Error("You are not a idadults researcher")


          }
        } else if (req.url.includes('validationuwo')) {
          if (req.userData.researchType == "validationuwo") {
            return next()

          } else {
            throw new Error("You are not a validationuwo researcher")


          }
        } else{
          console.log('reach end')
          return next()
        }

      } else {

        throw new Error("You are not a researcher")
      }
    }
    } catch (error) {
      console.log(error);
      return res.status(401).json({ message: "You are not authenticated!" });
    }
  };
