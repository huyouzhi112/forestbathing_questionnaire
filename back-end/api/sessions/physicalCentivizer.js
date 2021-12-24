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
const {Op} = require("sequelize");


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
                    var date = new Date(0); 
                    date.setUTCSeconds(event.interaction); //Converting the UTC epoch string to datetime
                    event_json.vidStart = date;
                }else if(event.typeOfInteraction.substring(0,6) == 'vidEnd'){
                    var date = new Date(0); 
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

                case global.admin:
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
                case global.EPAU:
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
                case global.system:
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
            // If valid, we increment the endTime by one day
            endTime.setHours(0, 0, 0, 0);
            endTime.setDate(endTime.getDate() + 1);   
            // console.log(endTime);
            timeFilterOptions = {
                [Op.gte]: startTime, // lower bound, inclusive
                [Op.lt]: endTime // upper bound, exclusive
                // [Op.between]: [startTime, endTime]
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
            // If valid, we increment the endTime by one day
            endTime.setHours(0, 0, 0, 0);
            endTime.setDate(endTime.getDate() + 1);   
            timeFilterOptions = {
                [Op.lt]: endTime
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
            userData.forEach(data => {
                // start the game
                if (video === '' && data.video_starts !== 0) {
                    video = data.video_title;
                    startTime = data.timestamp;
                    startedButNotEnded = true;
                }
                // end the game
                if (video === data.video_title && data.video_ends !== 0) {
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
            let minutesInYear = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            let weekMinutesInYear = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
            let speedInYear = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            let speedInYearInstances = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            let weekSpeedInYear = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
            let weekSpeedInYearInstances = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
            let distanceInYear = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            let weekDistanceInYear = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
            let time = 0
            let startedButNotEnded = false;
            const days2021 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
            // let dailyMinutes = []
            // let dailyMinutesByWeek = []
            let dailyDistance = []
            let dailyDistanceByWeek = []
            // let dailyAverageSpeed = []
            // let dailyAverageSpeedInstances = []
            let dailyAverageSpeedByWeek = []
            let weekStartDates = []
            // VERY IMPORTANT NOTE: 
            // Yes there are a lot of zero's below. Was it necessary and could it have been done another way?
            // I thought so at first, but the charts give incorrect data otherwise. 
            let dailyAverageSpeed = [  
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ]
            ];
            let dailyAverageSpeedInstances = [  
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ]
            ];
            let dailyMinutes = [  
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ],
                [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ]
            ];
            let dailyMinutesByWeek = [  
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0], 
                [ 0, 0, 0, 0, 0, 0, 0]
            ];
            for (var i = 0; i < 12; i++) {
                let array = new Array(days2021[i]).fill(0)
                // dailyMinutes.push(array)
                dailyDistance.push(array)
                // dailyAverageSpeed.push(array)
                // dailyAverageSpeedInstances.push(array)
            }
            for (var i = 0; i < 52; i++) {
                let array7 = new Array(7).fill(0)
                let array2 = new Array(2).fill(0)
                // dailyMinutesByWeek.push(array7)
                dailyDistanceByWeek.push(array7)
                dailyAverageSpeedByWeek.push(array7)
                weekStartDates.push(array2)
            }
            userData.forEach(data=>{
                if(video === "" && data.video_starts !== 0){
                    video = data.video_title
                    startTime = data.timestamp
                    startedButNotEnded = true
                }
                if(video !== ""){
                    speedArray.push(data.pedals*distancePerPedal*3600/5)
                }
                if(video === data.video_title && data.video_ends !== 0){
                    speed[video] = speedArray
                    let averageSpeed = 0;
                    if (speedArray.length != 0) {
                        for (var i = 0; i < speedArray.length; i++) {
                            averageSpeed += speedArray[i]
                        }
                        averageSpeed = averageSpeed / speedArray.length
                    }
                    time = data.timestamp
                    minutesInYear[time.getMonth()] += time - startTime
                    weekMinutesInYear[time.getMonth()][Math.floor((time.getDate()-1)/7)] += time - startTime
                    dailyMinutes[time.getMonth()][(time.getDate())-1] += time - startTime
                    speedInYear[time.getMonth()] += averageSpeed
                    speedInYearInstances[time.getMonth()]++
                    weekSpeedInYear[time.getMonth()][Math.floor((time.getDate()-1)/7)] += averageSpeed
                    weekSpeedInYearInstances[time.getMonth()][Math.floor((time.getDate()-1)/7)]++
                    dailyAverageSpeed[time.getMonth()][(time.getDate())-1] += averageSpeed;
                    dailyAverageSpeedInstances[time.getMonth()][(time.getDate())-1] += 1
                    totalTime += time - startTime
                    // distanceInYear[time.getMonth()] = distancePerPedal*speedInYear[time.getMonth()]*minutesInYear[time.getMonth()]/60000
                    // weekDistanceInYear[time.getMonth()][Math.floor(time.getDate()/7)] += distancePerPedal*weekSpeedInYear[time.getMonth()][Math.floor(time.getDate()/7)]*weekMinutesInYear[time.getMonth()][Math.floor(time.getDate()/7)]/60000
                    startTime = 0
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
            for (var i = 0; i < speedInYear.length; i++) {
                if (speedInYearInstances[i] != 0) {
                    speedInYear[i] = speedInYear[i]/speedInYearInstances[i]
                    // distanceInYear[i] = distanceInYear[i]/speedInYearInstances[i]
                }
                for (var j = 0; j < 5; j++) {
                    if (weekSpeedInYearInstances[i][j] != 0) {
                        weekSpeedInYear[i][j] = weekSpeedInYear[i][j]/weekSpeedInYearInstances[i][j]
                        // weekDistanceInYear[i][j] = weekDistanceInYear[i][j]/weekSpeedInYearInstances[i][j]
                    }
                }
            }
            for (var i = 0; i < minutesInYear.length; i++) {
                minutesInYear[i] = 0.001*minutesInYear[i]/60
                for (var j = 0; j < weekMinutesInYear[0].length; j++) {
                    weekMinutesInYear[i][j] = 0.001*weekMinutesInYear[i][j]/60
                }
                for (var k = 0; k < days2021[i]; k++) {
                    dailyMinutes[i][k] = 0.001*dailyMinutes[i][k]/60
                }
            }
            totalTime = 0.001*totalTime/60
            distanceCovered = distancePerPedal * distanceCovered
            for (var i = 0; i < 12; i++) {
                for (var j = 0; j < 5; j++) {
                    weekDistanceInYear[i][j] += weekSpeedInYear[i][j]*weekMinutesInYear[i][j]/60
                    distanceInYear[i] += weekSpeedInYear[i][j]*weekMinutesInYear[i][j]/60
                }
            }
            const dateDuration = {
                startDate: userData[0].timestamp,
                endDate: userData[userData.length - 1].timestamp
            }
            let dailyMinutesCounter = 0
            let weekCounter = 0;
            let currentWeek = 0;
            let today = new Date()
            for (var i = 0; i < 12; i++) {
                for (var j = 0; j < dailyMinutes[i].length; j++) {
                    if (dailyAverageSpeedInstances[i][j] != 0)
                        dailyAverageSpeed[i][j] = dailyAverageSpeed[i][j]/dailyAverageSpeedInstances[i][j]
                    if (today.getMonth() == i && today.getDate() == j+1)
                        currentWeek = weekCounter
                    let currDate = new Date(2021, i, j+1)
                    if (currDate.getDay() == 0) { // Sunday start
                        weekStartDates[weekCounter][0] = currDate.getMonth()
                        weekStartDates[weekCounter][1] = currDate.getDate()
                        dailyMinutesByWeek[weekCounter][dailyMinutesCounter] = dailyMinutes[i][j]
                        dailyAverageSpeedByWeek[weekCounter][dailyMinutesCounter] = dailyAverageSpeed[i][j]
                        dailyMinutesCounter++;
                    }
                    else {
                        if (dailyMinutesCounter == 0) continue
                        if (weekCounter > 50) break;
                        dailyMinutesByWeek[weekCounter][dailyMinutesCounter] = dailyMinutes[i][j]
                        dailyAverageSpeedByWeek[weekCounter][dailyMinutesCounter] = dailyAverageSpeed[i][j]
                        dailyMinutesCounter++;
                    }
                    if (dailyMinutesCounter == 7) {
                        weekCounter++
                        dailyMinutesCounter = 0
                    }
                }
            }
            weekCounter = 0
            return res.status(200).json({
                success: true,
                userData:{timesPlayed,distanceCovered,totalMapsDiscovered,totalTime,speed,videos, minutesInYear, weekMinutesInYear, dailyMinutes, dailyMinutesByWeek, dailyAverageSpeed, dailyAverageSpeedByWeek, dailyDistanceByWeek, currentWeek, weekStartDates, speedInYear, weekSpeedInYear, distanceInYear, weekDistanceInYear,dateDuration}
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

module.exports = router;