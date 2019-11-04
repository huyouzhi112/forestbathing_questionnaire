const LogDB = require('../models/log')
const errorLogDB = require('../models/errLog')
// const cleanLogStringDB = require('../models/cleanLogString')
module.exports = async (req, res, next) => {
    try {
      const log = await errorLogDB.create({
        activity: "Request" + req.originalUrl + req.method,
        datetime: Date.now(),
        log: req.body
      })
    } catch (err) {
      const log = await errorLogDB.create({
        activity: "Error catching request",
        datetime: Date.now(),
        // log: { err: err }
      })
      console.log(err)
    }
    next();
  
};
