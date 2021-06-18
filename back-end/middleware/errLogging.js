"use strict";

const LogDB = require('../models/log')
const errorLogDB = require('../models/errLog')
// const cleanLogStringDB = require('../models/cleanLogString')
module.exports = async (error, req, res, next) => {
    try {
      const log = await errorLogDB.create({
        activity: "Error" + req.originalUrl,
        datetime: Date.now(),
        log: { err: error}
      })
    } catch (err) {
      const log = await errorLogDB.create({
        activity: "Error catching error",
        datetime: Date.now(),
        // log: { err: err }
      })
      console.log(err)
    }
    next();
  
};
