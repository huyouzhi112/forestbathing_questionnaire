"use strict";
// Not sure if JSdoc works. Based on https://stackoverflow.com/questions/31818538/jsdocs-documenting-node-js-express-routes/41515805#41515805
/**
 * Express router providing data related routes
 * @module routers/data
 * @requires express
 */

/**
 * express module
 * @const
 */
const express = require('express');

/**
 * Express router provides physical centivizer data logging at `/api/physical-centivizer`.
 * @type {object}
 * @const
 * @namespace dataRouter
 */
const router = express.Router();

const getipaddress = require('../../controllers/getIPaddress');
const race_with_me_session = require('../../sql/src/models/physical_centivizer/race_with_me_session')
const race_with_me_events = require('../../sql/src/models/physical_centivizer/race_with_me_events')
const race_with_me_data = require('../../sql/src/models/physical_centivizer/race_with_me_data')
const global = require('../../controllers/globals');
const checkAuth = require('../../middleware/check-auth');
const sequelize = require('../../sql/database/connection')
const AdminSQL = require('../../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../../sql/src/models/long_term_care_models/affiliation')
const GroupSQL = require('../../sql/src/models/long_term_care_models/group')
const EPAUSQL = require('../../sql/src/models/external_paying_autonomous_user');
const PhysicalUnitManagerSQL = require('../../sql/src/models/physical_unit_manager')
const ResidentSQL = require('../../sql/src/models/long_term_care_models/resident')
const {Op} = require("sequelize");
const { peddleToDistanceMultiplier } = require('../../controllers/2racewithme/emailReport');


/**
 * Old route for recieving 2RaceWithMe event data.
 * @name post/data/old
 * @function
 * @memberof module:routers/data~dataRouter
 * @inner
 * @param {string} path - Path added to this router's URL
 * @param {callback} dataInserter - Express middleware.
 */
router.route('/')
    .post(async (req, res) => {
        try {
            const game_data = req.body
            const syncTableStructure = await race_with_me_session.sync({ alter: true })
            const session_data = await race_with_me_session.create({
                ip_address: getipaddress.getIp(req),
                user_id: game_data.userID,
                unit_id: game_data.unitID,
                start_time: game_data.start_time,
                end_time: game_data.end_time,
                video: game_data.videoPlayed.videoName
            });
            let events = [];
            game_data.eventList.forEach(event => {
                let event_json = {
                    session_id: session_data.dataValues.session_id,
                    interaction: event.interaction,
                    timestamp: event.timestamp,
                    typeOfInteraction: event.typeOfInteraction,
                    elapsedTime: event.elapsedTime
                }
                if(event.typeOfInteraction == 'buttonPress'){
                    event_json.buttonPress = event.interaction;
                }else if(event.typeOfInteraction == 'gameMode'){
                    event_json.gameMode = event.interaction;
                }else if(event.typeOfInteraction.substring(0,6) == 'vidSta'){
                    let date = new Date(0); 
                    date.setUTCSeconds(event.interaction); //Converting the UTC epoch string to datetime
                    event_json.vidStart = date;
                }else if(event.typeOfInteraction.substring(0,6) == 'vidEnd'){
                    let date = new Date(0); 
                    date.setUTCSeconds(event.interaction); //Converting the UTC epoch string to datetime
                    event_json.vidSEnd = date;
                }
                events.push(event_json)
            })
            const events_data = await race_with_me_events.bulkCreate(events);
            return res.status(201).json({
                success: true,
                message: "Data received successfully"
            })
        } catch (e) {
            console.log(e)
            return res.status(500).json({
                success: false,
            })
        }
    })

/**
 * Route recieving 2RaceWithMe data.
 * @name post/data
 * @function
 * @memberof module:routers/data~dataRouter
 * @inner
 * @param {string} path - Path added to this router's URL
 * @param {callback} dataInserter - Express middleware.
 */
router.post('/data', async function(req, res) {
        try {
            const game_data = req.body
            game_data.dataList.forEach(row => {
                row.ip_address = getipaddress.getIp(req)
            })
            const data_response = await race_with_me_data.bulkCreate(game_data.dataList);
            return res.status(201).json({
                success: true,
                message: "Data received successfully"
            })
        } catch (err) {
            console.log(err)
            return res.status(500).json({
                success: false,
                message: err
            })
        }
    })

/**
 * Route sending 2RaceWithMe data.
 * @name get/data
 * @function
 * @memberof module:routers/data~dataRouter
 * @inner
 * @param {string} path - Path added to this router's URL
 * @param {module} authMiddleware - Authorization middleware.
 * @param {callback} dataFormatter - Data formatting middleware.
 */
router.get('/game-data',checkAuth, async function(req, res)  {
        let query = "SELECT * FROM race_with_me_data"
        let unitDetails = []
        try {
            switch (req.userData.user_type) {

                case global.admin: {
                    const admin = await AdminSQL.findByPk(req.userData.userID)
                    unitDetails = await PhysicalUnitManagerSQL.findAll({
                        where:{managerId : admin.id},
                        attributes:{exclude:['createdAt', 'updatedAt']}
                    })
                    if(admin.affiliationId){
                        const affiliation = await AffiliationSQL.findByPk(admin.affiliationId)
                        const residents = await affiliation.getResident(
                            {
                                attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                                include: [
                                    { model: GroupSQL, as: global.group, through: { attributes: [] }, attributes: ['id'] },
                                    { model: EPAUSQL, foreignKey: 'ResidentControllerId', as: 'ResidentController', attributes: ['id', 'first_name', 'last_name', 'email'] },
                                ],
                            });
                        const residentIds = residents.map(resident => resident.id)
                        query += ` WHERE user_id IN (${residentIds.map(resident => `"${resident}"`).join(',')})`
                        if(unitDetails && unitDetails.length > 0)
                            query += ` OR unit_id IN (${unitDetails.map(unit => `"${unit.id}"`).join(',')})`
                        }
                    else if(unitDetails && unitDetails.length > 0){
                        query += ` WHERE unit_id IN (${unitDetails.map(unit => `"${unit.id}"`).join(',')})`
                    }
                    break;
                } case global.EPAU: {
                    const epau = await EPAUSQL.findByPk(req.userData.userID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    unitDetails = await PhysicalUnitManagerSQL.findAll({
                        where:{managerId : epau.id},
                        attributes:{exclude:['createdAt', 'updatedAt']}
                    })
                    const residentProfiles = await epau.getResidents();
                    if(residentProfiles && residentProfiles.length > 0){
                        const residentProfileIds = residentProfiles.map(resident => resident.id)
                        query += ` WHERE user_id IN (${residentProfileIds.map(resident => `"${resident}"`).join(',')})`
                        if(unitDetails && unitDetails.length > 0)
                            query += ` OR unit_id IN (${unitDetails.map(unit => `"${unit.id}"`).join(',')})`
                    }
                    else if(unitDetails && unitDetails.length > 0)
                        query += ` WHERE unit_id IN (${unitDetails.map(unit => `"${unit.id}"`).join(',')})`
                    
                    break;
                } case global.system:
                default:
                    break

            }
            const gameData = await sequelize.query(query,
                {
                    type: sequelize.QueryTypes.SELECT
                }
            );
            return res.status(201).json({
                success: true,
                gameData
            })
        } catch (e) {
            console.log(e)
            return res.status(500).json({
                success: false,
            })
        }
    })

// For user to get the data filter by time
router.get('/timeFilter/:dataType/:userId', checkAuth, async function(req, res) {
    try {
        if  (req.userData.user_type != global.admin && req.userData.user_type != global.EPAU ) {
            return res.status(403).json({
                success: false,
                message:"Unauthorized"
            })
        }

        Date.prototype.isValid = function () {
            // An invalid date object returns NaN for getTime() and NaN is the only
            // object not strictly equal to itself.
            return this.getTime() === this.getTime();
        };  
        
        // console.log(req.query);
        let timeFilterOptions;
        let residentProfiles = []
        let unitDetails = []
        // If we have both startTime and endTime
        if (req.query.startTime && req.query.endTime) {
            const startTime = new Date(req.query.startTime);
            const endTime = new Date(req.query.endTime);
            if (!startTime.isValid() || !endTime.isValid()) {
                return res.status(200).json({
                    success: true,
                    message: "Invalid Time"
                });
            }
            // If valid, we increment the endTime by one day
            endTime.setHours(0, 0, 0, 0);
            endTime.setDate(endTime.getDate() + 1);   
            // console.log(endTime);
            timeFilterOptions = {
                [Op.gte]: startTime, // lower bound, inclusive
                [Op.lt]: endTime // upper bound, exclusive
                // [Op.between]: [startTime, endTime]
            }
        // If we only have the startTime, so get all the data >= startTime
        } else if (req.query.startTime) {
            const startTime = new Date(req.query.startTime);
            if (!startTime.isValid()) {
                return res.status(200).json({
                    success: true,
                    message: "Invalid Time"
                })
            }
            timeFilterOptions = {
                [Op.gte]: startTime
            }
        // If we only have the endTime, so get all the data <= endTime
        } else if (req.query.endTime) {
            const endTime = new Date(req.query.endTime);
            if (!endTime.isValid()) {
                return res.status(200).json({
                    success: true,
                    message: "Invalid Time"
                });
            }
            // If valid, we increment the endTime by one day
            endTime.setHours(0, 0, 0, 0);
            endTime.setDate(endTime.getDate() + 1);   
            timeFilterOptions = {
                [Op.lt]: endTime
            }
        } else {
            timeFilterOptions = null;
        }
        // console.log(timeFilterOptions);
        let userData = [];
        const dataType = req.params.dataType;
        if (dataType == 'user-data') {
            const filterOptions = (timeFilterOptions === null) ? {user_id: req.params.userId} : 
                {user_id: req.params.userId, timestamp: timeFilterOptions};
            // console.log(filterOptions);
            userData = await race_with_me_data.findAll({
                where: filterOptions,
                order: [
                    ['timestamp', 'ASC']
                ]
            });
        } else if (dataType == 'unit-data') {
            const filterOptions = (timeFilterOptions === null) ? {unit_id: req.params.userId} :
                {unit_id: req.params.userId, timestamp: timeFilterOptions};
            userData = await race_with_me_data.findAll({
                where: filterOptions,
                order: [
                    ['timestamp', 'ASC']
                ]
            });
        } else if (dataType == 'epau-data'){
            const epau = await EPAUSQL.findByPk(
                req.params.userId,
                { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
            );
            if (!epau) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch account"
                })
            }
            residentProfiles = await epau.getResidents();
            unitDetails = await PhysicalUnitManagerSQL.findAll({
                where:{managerId:epau.id},
                attributes:{exclude:['createdAt', 'updatedAt']}
            })
            userData = await getUserData(residentProfiles,unitDetails,timeFilterOptions)
            
        } else if (dataType == "admin-data"){
            const adminDetails = await AdminSQL.findByPk(req.params.userId)
            if(adminDetails.affiliationId){
                residentProfiles = await ResidentSQL.findAll({
                    where:{TemporaryAffiliationControllerId:adminDetails.affiliationId},
                    attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']}
                })
            }
            unitDetails = await PhysicalUnitManagerSQL.findAll({
                where:{managerId:adminDetails.id},
                attributes:{exclude:['createdAt', 'updatedAt']}
            })
            userData = await getUserData(residentProfiles,unitDetails,timeFilterOptions)
        }

        // Follow the same logic as for the "/:dataType/:userId" route
        console.log("user data count", userData.length);
        if (userData.length < 1) {
            return res.status(200).json({
                success: true,
                message: "User does not have any data in this range."
            });
        } else {
            // We need distanceCovered, timesPlayed, totalTime, and totalMapDiscovered
            const totalMapsDiscovered = Array.from(new Set(userData.map(data=>data.video_title))).filter(item=>item != null).length
            const distanceCovered = userData.map(data=>data.pedals).reduce((a, b) => a + b, 0) * distancePerPedal;
            let startTime = 0;
            let totalTime = 0;
            let timesPlayed = 0;
            let video = "";
            let startedButNotEnded = false;
            let curVideo = null;
            userData.forEach(data => {
                // start the game
                if (video === '' && (data.video_starts > 0 || (data.video_title != null && data.video_title != curVideo))) { 
                    video = data.video_title;
                    startTime = data.timestamp;
                    startedButNotEnded = true;
                    curVideo = video;
                }
                // end the game
                if (video === data.video_title && data.video_ends > 0) {
                    totalTime += data.timestamp - startTime;
                    startTime = 0;
                    timesPlayed ++;
                    video = '';
                    startedButNotEnded = false;
                }
                if (startedButNotEnded === true && video !== data.video_title) {
                    video = '';
                    startedButNotEnded = false;
                }
            });
            totalTime = 0.001 * totalTime / 60;
            return res.status(200).json({
                success: true,
                userData: {timesPlayed, distanceCovered, totalMapsDiscovered, totalTime}
            });
        }

    } catch(e){
        console.log(e)
        return res.status(500).json({
            success: false,
        })
    }
});

// So we can use it in two places
const distancePerPedal =  0.00675 // in km
async function getUserData(residentProfiles,unitDetails,timeFilterOptions = null){
    if( residentProfiles && residentProfiles.length > 0 && unitDetails && unitDetails.length > 0)
    {
        return await race_with_me_data.findAll({
            where:{
                $or: [
                    {
                        user_id: residentProfiles.map(resident => resident.id),
                        ...(timeFilterOptions && {timestamp:timeFilterOptions})
                    }, 
                    {
                        unit_id: unitDetails.map(unit => unit.id),
                        ...(timeFilterOptions && {timestamp:timeFilterOptions})
                    }
                ]
            },
            order: [
                ['timestamp', 'ASC']
            ],
        })
    }else if (residentProfiles && residentProfiles.length > 0){
        return await race_with_me_data.findAll({
            where:{
                    user_id: residentProfiles.map(resident => resident.id),
                    ...(timeFilterOptions && {timestamp:timeFilterOptions})
            },
            order: [
                ['timestamp', 'ASC']
            ],
        })
    }else if (unitDetails && unitDetails.length > 0){
        return await race_with_me_data.findAll({
            where:{
                unit_id: unitDetails.map(unit => unit.id),
                ...(timeFilterOptions && {timestamp:timeFilterOptions})
            },
            order: [
                ['timestamp', 'ASC']
            ],
        })
    }
    return [];
}

// HELPER FUNCTIONS

// https://stackoverflow.com/questions/542938/how-to-calculate-number-of-days-between-two-dates
function treatAsUTC(date) {
    let result = new Date(date);
    result.setMinutes(result.getMinutes() - result.getTimezoneOffset());
    return result;
}

function daysBetween(startDate, endDate) {
    let millisecondsPerDay = 24 * 60 * 60 * 1000;
    return (treatAsUTC(endDate) - treatAsUTC(startDate)) / millisecondsPerDay;
}

router.get('/:dataType/:userId',checkAuth, async function(req, res)  {
    try {
        if  (req.userData.user_type != global.admin && req.userData.user_type != global.EPAU ) {
            return res.status(403).json({
                success: false,
                message:"Unauthorized"
            })
        }
        let residentProfiles = []
        let unitDetails = []
        let userData = []
        const dataType = req.params.dataType
        if (dataType == 'user-data'){
            userData = await race_with_me_data.findAll({
            where:{
                user_id:req.params.userId
            },
            order: [
                ['timestamp', 'ASC']
            ],
        })
        } else if (dataType == 'unit-data'){
            userData = await race_with_me_data.findAll({
                where:{
                    unit_id : req.params.userId
                },
                order: [
                    ['timestamp', 'ASC']
                ],
        })
        } else if (dataType == 'epau-data'){
            const epau = await EPAUSQL.findByPk(
                req.params.userId,
                { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
            );
            if (!epau) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch account"
                })
            }
            residentProfiles = await epau.getResidents();
            unitDetails = await PhysicalUnitManagerSQL.findAll({
                where:{managerId:epau.id},
                attributes:{exclude:['createdAt', 'updatedAt']}
            })
            userData = await getUserData(residentProfiles,unitDetails)
            
        } else if (dataType == "admin-data"){
            const adminDetails = await AdminSQL.findByPk(req.params.userId)
            if(adminDetails.affiliationId){
                residentProfiles = await ResidentSQL.findAll({
                    where:{TemporaryAffiliationControllerId:adminDetails.affiliationId},
                    attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']}
                })
            }
            unitDetails = await PhysicalUnitManagerSQL.findAll({
                where:{managerId:adminDetails.id},
                attributes:{exclude:['createdAt', 'updatedAt']}
            })
            userData = await getUserData(residentProfiles,unitDetails)
        }
        if(userData.length >=1)
        {
            let timesPlayed = 0 //Array.from(userData.filter(data=>data.video_ends === 1)).length
            const totalMapsDiscovered = Array.from(new Set(userData.map(data=>data.video_title))).filter(item=>item != null).length
            let distanceCovered = userData.map(data=>data.pedals).reduce((a, b) => a + b, 0)
            let startTime = 0
            let video = ""
            let totalTime = 0
            let speed = {}
            let speedArray=[]
            let videos = {}

            let time = 0
            let startedButNotEnded = false;

            let firstTime = true;
            let startDate;
            let emptyWeek = new Array(7).fill(0)

            let newWeekDataMinutes = [];
            let newWeekDataSpeed = [];
            let newWeekDataSpeedInstances = [];
            newWeekDataMinutes.push(emptyWeek)
            newWeekDataSpeed.push(emptyWeek)
            newWeekDataSpeedInstances.push(emptyWeek)

            let newYearDataMinutes = [];
            newYearDataMinutes.push(new Array(12).fill(0))
            let newYearDataSpeed = [];
            newYearDataSpeed.push(new Array(12).fill(0))
            let newYearDataSpeedInstances = [];
            newYearDataSpeedInstances.push(new Array(12).fill(0))

            let startYear;
            let currYear;
            let currYearIndex = 0;

            let curVideo = null;

            userData.forEach(data=>{
                if (video === '' && (data.video_starts > 0 || (data.video_title != null && data.video_title != curVideo))) { 
                //if(video === "" && data.video_starts !== 0){
                    video = data.video_title
                    startTime = data.timestamp
                    startedButNotEnded = true
                    curVideo = video;
                }
                if(video !== ""){
                    speedArray.push(data.pedals*distancePerPedal*3600/5)
                }
                if(video === data.video_title && data.video_ends > 0){
                    speed[video] = speedArray
                    let averageSpeed = 0;
                    if (speedArray.length != 0) {
                        for (let i = 0; i < speedArray.length; i++) {
                            averageSpeed += speedArray[i]
                        }
                        averageSpeed = averageSpeed / speedArray.length
                    }

                    time = data.timestamp
                    if (firstTime === true) { // set startDate as the Sunday of the week with first recorded data
                        startDate = time;
                        // startDate.setHours(startDate.getHours() + 6)
                        console.log("Before modification", startDate)
                        startYear = startDate.getUTCFullYear()
                        // console.log(startDate.getUTCFullYear(), startDate.getFullYear())
                        currYear = startYear;
                        console.log(startDate.getDate() + ", " + startDate.getDay())
                        console.log(startDate.getUTCDay(), startDate.getDay())
                        if (startDate.getUTCDay() !== 0) { // not Sunday
                            // if (startDate.getDate() - startDate.getDay() < 1) { // previous month
                            //     // case not accounted for yet
                            // }
                            // console.log(startDate.getUTCDate() - startDate.getUTCDay() - 1, startDate.getDate() - startDate.getDay() - 1)
                            startDate.setDate(startDate.getUTCDate() - startDate.getUTCDay()) // not sure if -1 needed
                            startDate.setHours(0, 0, 0)
                        }
                        console.log("After modification", startDate)
                    }
                    let dateGap = Math.floor(daysBetween(startDate, time)) // time is local time, so this should always return 
                    // console.log(dateGap) // Aug 5 local time, 4 days between 

                    let arraysToAppend = 0;
                    if (Math.floor(dateGap/7) + 1 > newWeekDataMinutes.length)
                        arraysToAppend = Math.floor(dateGap/7) + 1 - newWeekDataMinutes.length
                    for (let i = 0; i < arraysToAppend; i++) {
                        newWeekDataMinutes.push(new Array(7).fill(0))
                        newWeekDataSpeed.push(new Array(7).fill(0))
                        newWeekDataSpeedInstances.push(new Array(7).fill(0))
                    }
                    
                    let correspondingWeek = Math.floor(dateGap/7)
                    let correspondingDay = dateGap % 7
                    // console.log(dateGap + ": " + correspondingWeek + ", " + correspondingDay)
                    
                    if (firstTime === true)
                        firstTime = false;

                    if (time > startTime) {
                        newWeekDataMinutes[correspondingWeek][correspondingDay] += (time - startTime)/60000
                        newWeekDataSpeed[correspondingWeek][correspondingDay] += averageSpeed
                        newWeekDataSpeedInstances[correspondingWeek][correspondingDay]++

                        // console.log(time.getUTCFullYear(), time.getFullYear())
                        if (time.getUTCFullYear() !== currYear) {
                            newYearDataMinutes.push(new Array(12).fill(0))
                            newYearDataSpeed.push(new Array(12).fill(0))
                            newYearDataSpeedInstances.push(new Array(12).fill(0))
                            currYear = time.getUTCFullYear()
                            // console.log(time.getUTCFullYear(), time.getFullYear())
                            currYearIndex++
                        }

                        newYearDataMinutes[currYearIndex][time.getUTCMonth()] += (time - startTime)/60000
                        newYearDataSpeed[currYearIndex][time.getUTCMonth()] += averageSpeed
                        newYearDataSpeedInstances[currYearIndex][time.getUTCMonth()]++
                        // console.log(time.getUTCMonth(), time.getMonth())

                        totalTime += time - startTime
                        startTime = 0
                    }

                    speedArray=[]
                    timesPlayed++

                    if (Object.keys(videos).includes(video)) {
                        videos[video] += 1
                    }
                    else {
                        videos[video] = 1
                    }
                    video = ""
                    startedButNotEnded = false
                }
                if (startedButNotEnded === true && video !== data.video_title) {
                    video = ""
                    startedButNotEnded = false
                }
            })

            // distance doesn't work for some reason, so it's done in dashboard.js
            for (let i = 0; i < newWeekDataSpeed.length; i++) {
                for (let j = 0; j < 7; j++) {
                    if (newWeekDataSpeedInstances[i][j] !== 0) {
                        newWeekDataSpeed[i][j] = newWeekDataSpeed[i][j]/newWeekDataSpeedInstances[i][j]
                    }
                }
            }
            for (let i = 0; i < newYearDataSpeed.length; i++) {
                for (let j = 0; j < 12; j++) {
                    if (newYearDataSpeedInstances[i][j] !== 0) {
                        newYearDataSpeed[i][j] = newYearDataSpeed[i][j]/newYearDataSpeedInstances[i][j]
                    }
                }
            }

            // List of Sundays, since week data begins on a Sunday
            // https://stackoverflow.com/questions/53094788/get-a-list-of-sundays-for-next-three-months
            let sundays = []
            let sunday = startDate
            // sunday.setDate(sunday.getDate() + 7 - sunday.getDay());

            for (let i = 0; i < newWeekDataMinutes.length; i++) {
                // console.log(sunday.toLocaleString());
                sundays.push(new Date(sunday.getTime()));
                sunday.setDate(sunday.getDate() + 7);
                // console.log(sunday.getUTCDate(), sunday.getDate())
            }

            totalTime = 0.001*totalTime/60
            distanceCovered = distancePerPedal * distanceCovered

            const dateDuration = {
                startDate: userData[0].timestamp,
                endDate: userData[userData.length - 1].timestamp
            }

            return res.status(200).json({
                success: true,
                userData:{timesPlayed,distanceCovered,totalMapsDiscovered,totalTime,speed,videos,dateDuration, newWeekDataMinutes, newWeekDataSpeed, newYearDataMinutes, newYearDataSpeed, sundays, startYear}
            })
        }else{
            return res.status(200).json({
                success: true,
                message:"User does not have any data"
            })
        }
    }
    catch(e){
        console.log(e)
        return res.status(500).json({
            success: false,
        })
    }
})

router.get('/report/:dataType/:userId', checkAuth, async function (req, res) {
    try {
        if (req.userData.user_type != global.admin && req.userData.user_type != global.EPAU) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized"
            })
        }
        if (!req.query.startTime || !req.query.endTime) {
            return res.status(403).json({
                success: false,
                message: "startTimestamp and endTimestamp required"
            })
        }
        let date1 = new Date(req.query.startTime)
        let date2 = new Date(req.query.endTime)
        // Next day
        date2.setHours(0, 0, 0, 0);
        date2.setDate(date2.getDate() + 1);
        let data = [] 
        const dataType = req.params.dataType
        if (dataType == 'user-data') {
            data = await race_with_me_data.findAll({
                attributes: ['ip_address', 'unit_id', 'user_id', 'video_title', 'timestamp', 'session_starts', 'video_starts', 'video_ends', 'pedals'],
                where: {
                    user_id: req.params.userId,
                    timestamp: {
                        // [Op.between]: [date1.toISOString(), date2.toISOString()]
                        // Op.between: date1 <= data <= date2 but we want date1 <= data < date2 + 1
                        [Op.gte]: date1, // lower bound, inclusive
                        [Op.lt]: date2 // upper bound, exclusive 
                    }
                },
                order: [
                    ['timestamp', 'ASC']
                ],
            })
        } else if (dataType == 'unit-data') {
            data = await race_with_me_data.findAll({
                attributes: ['ip_address', 'unit_id', 'user_id', 'video_title', 'timestamp', 'session_starts', 'video_starts', 'video_ends', 'pedals'],
                where: {
                    unit_id: req.params.userId,
                    timestamp: {
                        // [Op.between]: [date1.toISOString(), date2.toISOString()]
                        [Op.gte]: date1, // lower bound, inclusive
                        [Op.lt]: date2 // upper bound, exclusive 
                    }
                },
                order: [
                    ['timestamp', 'ASC']
                ],
            })
        }
        //Process data:
        let videos = [];
        let vid = 0;
        for (let i = 0; i < data.length; i++) {
            if (data[i].video_starts > 0) {
                videos.push({
                    ip_address: data[i].ip_address,
                    unit_id: data[i].unit_id,
                    user_id: data[i].user_id || "None",
                    title: data[i].video_title,
                    start_time: data[i].timestamp,
                    pedals: data[i].pedals,
                });
            }

            if (vid < videos.length) {
                videos[vid].pedals += data[i].pedals; //slightly underestimates pedals
                if (data[i].user_id) {
                    videos[vid].user_id = data[i].user_id;
                }
                if (data[i].video_ends > 0) {
                    let timeTaken = (data[i].timestamp - videos[vid].start_time) + 5000;
                    videos[vid].duration = new Date(timeTaken).toISOString().substr(11, 8); //slightly overestimates duration to avoid 0 length showing up
                    videos[vid].pedals_per_min = (videos[vid].pedals / (timeTaken / (1000 * 60))).toFixed(2);
                    videos[vid].total_distance = (videos[vid].pedals * peddleToDistanceMultiplier).toFixed(2) + ' m';
                    vid++;
                }
            }
        }
        return res.status(200).json({
            success: true,
            report: videos
        })
    }
    catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
        })
    }
})
module.exports = router;