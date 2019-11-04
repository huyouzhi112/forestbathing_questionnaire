const LogDB = require('../models/log')
const cleanLogDB = require('../models/cleanLog')
const cleanLogStringDB = require('../models/cleanLogString')
exports.logData = async function (req, activity) {
  try {

    const log = await LogDB.create({
      activity: activity,
      datetime: req.body.datetime || Date.now(),
      recievedDateTime: Date.now(),
      log: req.body
    })
    const alreadyExists = await cleanLogDB.find({ datetime: req.body.datetime })
    console.log('already exists',alreadyExists)
    if (alreadyExists.length>0) {

    }
    else {
      const cleanLog = await cleanLogDB.create({
        activity: activity,
        datetime: req.body.datetime|| Date.now(),
        recievedDateTime: Date.now(),
        log: req.body
      })
    }
    // Final storage
    await cleanLogStringDB.create({log:JSON.stringify(req.body)})
  } catch (err) {
    const log = await LogDB.create({
      activity: "Error",
      datetime: req.body.datetime|| Date.now(),
      recievedDateTime: Date.now(),
      log: { err: err }
    })
    console.log(err)
  }
}