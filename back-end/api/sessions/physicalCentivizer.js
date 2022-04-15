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
const peddleToDistanceMultiplier = global.peddleToDistanceMultiplier;
// So we can use it in two places
const distancePerPedal =  global.peddleToDistanceMultiplier / 1000 // in km
const gameData = require('../../controllers/2racewithme/gameData');
const emailReport = require('../../controllers/2racewithme/emailReport')
const errors = require('../../controllers/errors');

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
            const game_response = await gameData.createGames(game_data.dataList);
            if (game_response && data_response) return res.status(201).json({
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
        
        let date1 = new Date(req.query.startTime);
        let date2 = new Date(req.query.endTime);
        date2.setHours(0, 0, 0, 0);
        date2.setDate(date2.getDate() + 1);

        let userData = await gameData.getGames(req.params.userId, req.params.dataType, date1.getTime(), date2.getTime());

        // Follow the same logic as for the "/:dataType/:userId" route
        if (userData.length < 1) {
            return res.status(200).json({
                success: true,
                message: "User does not have any data in this range."
            });
        } else {
            // We need distanceCovered, timesPlayed, totalTime, and totalMapDiscovered
            const totalMapsDiscovered = Array.from(new Set(userData.map(data=>data.video_title))).filter(item=>item != null && !item.started_but_not_ended).length;
            // distancePerPedal changes a lot, safer to not use preprocessed distance:
            const distanceCovered = userData.map(data=>data.pedals).reduce((a, b) => a + b, 0) * distancePerPedal;
            let totalTime = userData.map(data=>data.total_time).reduce((a, b) => a + b, 0);
            let timesPlayed = userData.filter(item=>item != null && !item.started_but_not_ended).length;
            
            totalTime = 0.001 * totalTime / 60;
            return res.status(200).json({
                success: true,
                userData: {timesPlayed, distanceCovered, totalMapsDiscovered, totalTime}
            });
        }

    } catch (err) {
        console.log(err);
        return errors.error_to_http(res, err);
    }
});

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

        let userData = await gameData.getGames(req.params.userId, req.params.dataType);

        // Follow the same logic as for the "/:dataType/:userId" route
        if (userData.length < 1) {
            return res.status(200).json({
                success: true,
                message: "User does not have any data in this range."
            });
        } else {
            // We need distanceCovered, timesPlayed, totalTime, and totalMapDiscovered
            const totalMapsDiscovered = Array.from(new Set(userData.map(data=>data.video_title))).filter(item=>item != null && !item.started_but_not_ended).length;
            // distancePerPedal changes a lot, safer to not use preprocessed distance:
            const distanceCovered = userData.map(data=>data.pedals).reduce((a, b) => a + b, 0) * distancePerPedal;
            let totalTime = userData.map(data=>data.total_time).reduce((a, b) => a + b, 0);
            totalTime = 0.001 * totalTime / 60;
            let timesPlayed = userData.filter(item=>item != null && !item.started_but_not_ended).length;
            let videos = {};
            let speed = {};
            for (const video of userData) {
                const name = video.video_title;
                videos[name] = videos[name] ? videos[name] + 1 : 1;
                speed[name] = await gameData.getSpeedArray(video.unit_id,video.start_time,video.end_time);
            }
            
            

            // set startDate as the Sunday of the week with first recorded data
            let startDate = new Date(userData[0].start_time);
            let startYear = startDate.getUTCFullYear();
            if (startDate.getUTCDay() !== 0) // not Sunday
                startDate.setDate(startDate.getUTCDate() - startDate.getUTCDay())
            startDate.setHours(0, 0, 0) // set exact time to midnight local time

            let newWeekDataMinutes = [];
            let newWeekDataSpeed = [];
            let newWeekDataSpeedInstances = [];
            newWeekDataMinutes.push(new Array(7).fill(0))
            newWeekDataSpeed.push(new Array(7).fill(0))
            newWeekDataSpeedInstances.push(new Array(7).fill(0))

            let newYearDataMinutes = [];
            let newYearDataSpeed = [];
            let newYearDataSpeedInstances = [];
            newYearDataMinutes.push(new Array(12).fill(0))
            newYearDataSpeed.push(new Array(12).fill(0))
            newYearDataSpeedInstances.push(new Array(7).fill(0))

            
            let currYear = startYear;
            let currYearIndex = 0;

            for (const video of userData) {
                const startTime = video.start_time;
                const endTime = video.end_time;

                //let time = video.start_time;
                
                let dateGap = Math.floor(daysBetween(startDate, new Date(endTime))) // calculation based on startDate midnight local time and local time of video event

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
                
                // if (firstTime === true)
                //     firstTime = false;

                if (endTime > startTime) {
                    newWeekDataMinutes[correspondingWeek][correspondingDay] += (endTime - startTime)/60000;
                    newWeekDataSpeed[correspondingWeek][correspondingDay] += video.pedals_per_min*peddleToDistanceMultiplier/1000*60;
                    newWeekDataSpeedInstances[correspondingWeek][correspondingDay]++

                    if (endTime.getUTCFullYear() !== currYear) {
                        newYearDataMinutes.push(new Array(12).fill(0))
                        newYearDataSpeed.push(new Array(12).fill(0))
                        newYearDataSpeedInstances.push(new Array(12).fill(0))
                        currYear = endTime.getUTCFullYear()
                        currYearIndex++
                    }

                    newYearDataMinutes[currYearIndex][endTime.getUTCMonth()] += (endTime - startTime)/60000;
                    newYearDataSpeed[currYearIndex][endTime.getUTCMonth()] += video.pedals_per_min*peddleToDistanceMultiplier/1000*60;
                    newYearDataSpeedInstances[currYearIndex][endTime.getUTCMonth()]++

                    //totalTime += endTime - startTime
                    //startTime = 0
                }
                
            }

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
            }

            const dateDuration = {
                startDate: userData[0].start_time,
                endDate: userData[userData.length - 1].end_time
            }
            return res.status(200).json({
                success: true,
                userData:{timesPlayed,distanceCovered,totalMapsDiscovered, totalTime, speed, videos,dateDuration, newWeekDataMinutes, newWeekDataSpeed, newYearDataMinutes, newYearDataSpeed, sundays, startYear}
            });
        }
    } catch (err) {
        console.log(err);
        return errors.error_to_http(res, err);
    }
})

router.get('/speed/:unitId/:startTime/:endTime',checkAuth, async function(req, res)  {
    try {
        if  (req.userData.user_type != global.admin && req.userData.user_type != global.EPAU ) {
            return res.status(403).json({
                success: false,
                message:"Unauthorized"
            })
        }
        let speed = await gameData.getSpeedArray(req.params.unitId,req.params.startTime,req.params.endTime);
        return res.status(200).json({
            success: true,
            speed:{speed}
        });
    } catch (err) {
        console.log(err);
        return errors.error_to_http(res, err);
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

        let videos = await gameData.getGames(req.params.userId, req.params.dataType, date1.getTime(), date2.getTime());
        let csvString = await emailReport.make2rwmCSV(videos); //TODO move this function out of emailReport
        
        return res.status(200).json({
            success: true,
            report: csvString
        })
    }
    catch (err) {
        console.log(err);
        return errors.error_to_http(res, err);
    }
})
module.exports = router;