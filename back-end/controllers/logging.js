"use strict";

const LogDB = require('../models/log')
// const getIpAddress = require('../controllers/getIPaddress')
// const cleanLogStringDB = require('../models/cleanLogString')
// exports.logData = async function (req, activity) {
//   try {

//     const log = await LogDB.create({
//       activity: activity,
//       datetime: req.body.datetime || Date.now(),
//       recievedDateTime: Date.now(),
//       log: req.body
//     })
//     const alreadyExists = await cleanLogDB.find({ datetime: req.body.datetime })
//     console.log('already exists',alreadyExists)
//     if (alreadyExists.length>0) {

//     }
//     else {
//       const cleanLog = await cleanLogDB.create({
//         activity: activity,
//         datetime: req.body.datetime|| Date.now(),
//         recievedDateTime: Date.now(),
//         log: req.body
//       })
//     }
//     // Final storage
//     await cleanLogStringDB.create({log:JSON.stringify(req.body)})
//   } catch (err) {
//     const log = await LogDB.create({
//       activity: "Error",
//       datetime: req.body.datetime|| Date.now(),
//       recievedDateTime: Date.now(),
//       log: { err: err }
//     })
//     console.log(err)
//   }
// }
exports.logError = async function ( error, activity) {
  try {
    // console.log('dsafa')
    // for(let key in error){
    //   console.log("message: ", key, error[key])
    // }
    // console.log('error log', error, typeof error, JSON.stringify(error),error.toString())
    // if( error){

    // }
    const log = await LogDB.create({
      activity: "Error" + activity,
      recievedDateTime: Date.now(),
      log: error.toString(),
      message: JSON.stringify(error)
      // ip_address: getIpAddress.getIp(req) || "No where"
    })
  } catch (err) {
    const log = await LogDB.create({
      activity: "Error catching error",
      recievedDateTime: Date.now(),
      // log: { err: err }
    })
    console.log(err)
  }
}