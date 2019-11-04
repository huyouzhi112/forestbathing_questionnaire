const LogDB = require('../models/log')
const errorLogDB = require('../models/errLog')
// const cleanLogStringDB = require('../models/cleanLogString')
module.exports = async (req, res, next) => {
    try {
      const log = await LogDB.create({
        activity: "Request" + req.originalUrl + req.method,
        recievedDateTime: Date.now(),
        log: req.body
      })
    } catch (err) {
      const log = await LogDB.create({
        activity: "Error catching request",
        recievedDateTime: Date.now(),
        // log: { err: err }
      })
      console.log(err)
    }
    next();
  
};
