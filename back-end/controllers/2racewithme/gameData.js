"use strict";
/**
 * This file contains functions for creating and getting 2RaceWithMe video play data.
 */
var nodemailer = require('nodemailer');
const sequelize = require('../../sql/database/connection');
const {Op} = require("sequelize");
const global = require('../../controllers/globals');
const race_with_me_data = require('../../sql/src/models/physical_centivizer/race_with_me_data');
const AdminSQL = require('../../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../../sql/src/models/long_term_care_models/affiliation')
const GroupSQL = require('../../sql/src/models/long_term_care_models/group')
const EPAUSQL = require('../../sql/src/models/external_paying_autonomous_user');
const PhysicalUnitManagerSQL = require('../../sql/src/models/physical_unit_manager')
const ResidentSQL = require('../../sql/src/models/long_term_care_models/resident');
const race_with_me_games = require('../../sql/src/models/physical_centivizer/race_with_me_games');
const errors = require('../errors');

const peddleToDistanceMultiplier = global.peddleToDistanceMultiplier;

/**
 * Populate race_with_me_games based on data provided.
 * @param {Array.{<JSON>}} data - The new data that is being added (has not been added yet).
 */
async function createGames(data) {
        //Process data:

        let videos = [];
        let vid = 0;
        let vidStarti = 0;
        for(let i=0; i<data.length;i++) {
            if (data[i].unit_id == "") { //Just ignore these for now
                continue;
            }

            if (vid < videos.length && data[i].session_starts > 0){
                videos[vid] = updateFinalStats(videos[vid], data[i-1].timestamp);
                vid++;
            }

            if(data[i].video_starts > 0){// || (videos[vid] && (videos[vid].title != data[i].video_title))){
                videos.push({
                    ip_address: data[i].ip_address,
                    unit_id: data[i].unit_id,
                    user_id: null,
                    video_title: data[i].video_title,
                    start_time: data[i].timestamp,
                    pedals: 0,
                    time_pedaling: 0,
                    users: {}, //For tracking which users appear how many times
                    started_but_not_ended: true,
                });
                vidStarti = i;
            }
            
            if (vid < videos.length) {
                videos[vid].pedals += data[i].pedals; //slightly underestimates pedals
                if (vidStarti > 0 && data[i].timestamp - data[i-1].timestamp < 7000 && data[i].pedals>0) {
                    videos[vid].time_pedaling += data[i].timestamp - data[i-1].timestamp;
                }
                if (data[i].user_id){
                    videos[vid].users[data[i].user_id] = (videos[vid].users[data[i].user_id] || 0) + 1;
                }
                if (data[i].video_ends > 0){
                    videos[vid] = updateFinalStats(videos[vid], data[i].timestamp);
                    videos[vid].started_but_not_ended = false;
                    vid++;
                }
            }
        }
        //console.log(videos)
        try {
            return await race_with_me_games.bulkCreate(videos);
        } catch(err) {
            let dupes = 0;
            for (let i = 0; i< videos.length; i++) {
                try{
                    await race_with_me_games.create(videos[i]);
                } catch (err) {
                    dupes++;
                    continue;
                }
            }
            console.log(`Creating race_with_me_games rows: ${dupes} duplicates out of ${videos.length}`)
            return dupes, videos.length;
        }
        //want to fill
        // let game = {
        //     start_time: 
        //       end_time:
        //       unit_id
        //       user_id
        //       video_title: 
        //       pedals: 
        //       time_pedaling: 
        //       total_time: 
        //       pedals_per_min: ,
        //       distance:,
        // }
}

/**
 * Updates and sets the properties "total_time", "pedals_per_minute", "distance", "end_time", "user_id" given the timestamp of the data.
 * @param {JSON} videos A json that has the properties "start_time", "time_pedaling", "users", and "pedals"
 * @param {number} timestamp The timestamp in milliseconds
 */
function updateFinalStats(video, timestamp){
    let timeTaken = (timestamp-video.start_time)+5000;
    video.total_time = timeTaken; //slightly overestimates total_time to avoid 0 length showing up
    let timePedaling = video.time_pedaling;
    video.pedals_per_min = timePedaling > 0 ? (video.pedals / (timePedaling / (1000*60))) : 0;
    video.distance = video.pedals * peddleToDistanceMultiplier / 1000;
    video.end_time = timestamp;
    video.user_id = getMostFrequentUser(video.users);
    delete video.users;
    return video;
}

/**
 * Returns the key that maps to the highest number in a JSON.
 * @param {JSON} users A map of users to number of times seen
 * @returns The user that was most frequently seen
 */
function getMostFrequentUser(users) {
    let user = null;
    for (let key in users) {
        if (user == null || users[key] > user)
            user = key;
    }
    return user;
}

Date.prototype.isValid = function () {
    // An invalid date object returns NaN for getTime() and NaN is the only
    // object not strictly equal to itself.
    return this.getTime() === this.getTime();
}; 

/**
 * Retrieves the game data for a user or unit.
 * @param {string} userId The user's id (can be a resident, an epau, or an admin).
 * @param {string} dataType Represents which type of data: can be "user-data", "unit-data", "epau-data", "admin-data"
 * @param {number} startTime The start time of the video in ms
 * @param {number} endTime The end time of the video in ms
 * @returns An array of JSON's desciribing each video watched.
 */
async function getGames(userId, dataType, startTime = 0, endTime = Date.now()) {
    let timeFilterOptions;
    let residentProfiles = []
    let unitDetails = []
    // If we have both startTime and endTime
    if (startTime && endTime) {
        startTime = new Date(startTime);
        endTime = new Date(endTime);
        if (!startTime.isValid() || !endTime.isValid()) {
            throw errors.invalid_time();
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
    } else if (startTime) {
        startTime = new Date(startTime);
        if (!startTime.isValid()) {
            throw errors.invalid_time();
        }
        timeFilterOptions = {
            [Op.gte]: startTime
        }
    // If we only have the endTime, so get all the data <= endTime
    } else if (endTime) {
        endTime = new Date(endTime);
        if (!endTime.isValid()) {
            throw errors.invalid_time();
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
    let userData = [];
    if (dataType == 'user-data') {
        const filterOptions = (timeFilterOptions === null) ? {user_id: userId} : 
           {user_id: userId, start_time: timeFilterOptions};

        userData = await race_with_me_games.findAll({
            where: filterOptions,
            order: [
                ['start_time', 'ASC']
            ]
        });
    } else if (dataType == 'unit-data') {
        const filterOptions = (timeFilterOptions === null) ? {unit_id: userId} :
            {unit_id: userId, start_time: timeFilterOptions};
        userData = await race_with_me_games.findAll({
            where: filterOptions,
            order: [
                ['start_time', 'ASC']
            ]
        });
    } else if (dataType == 'epau-data'){
        const epau = await EPAUSQL.findByPk(
            userId,
            { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
        );
        if (!epau) {
            throw errors.your_account_not_found();
        }
        residentProfiles = await epau.getResidents();
        unitDetails = await PhysicalUnitManagerSQL.findAll({
            where:{managerId:epau.id},
            attributes:{exclude:['createdAt', 'updatedAt']}
        })
        unitDetails = unitDetails.map((unit)=>unit.dataValues);
        userData = await getUserData(residentProfiles,unitDetails,timeFilterOptions);
        
    } else if (dataType == "admin-data"){
        const adminDetails = await AdminSQL.findByPk(userId);
        if(adminDetails.affiliationId){
            residentProfiles = await ResidentSQL.findAll({
                where:{TemporaryAffiliationControllerId:adminDetails.affiliationId},
                attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']}
            })
            residentProfiles = residentProfiles.map((resident)=>resident.dataValues);
        }
        unitDetails = await PhysicalUnitManagerSQL.findAll({
            where:{managerId:adminDetails.id},
            attributes:{exclude:['createdAt', 'updatedAt']}
        })
        unitDetails = unitDetails.map((unit)=>unit.dataValues);
        userData = await getUserData(residentProfiles,unitDetails,timeFilterOptions);
    } else if (dataType == "") {
        userData = await getUserData(null,null,timeFilterOptions);
    } else {
        throw errors.unknown_data_type();
    }
    return userData;
}

/**
 * Gets the game data for given residents, units, and time options. If nothing is given it gets ALL session data.
 * @param {Array.<JSON>} residentProfiles The array of residents to get games of
 * @param {Array.<JSON>} unitDetails The array of units to get games of
 * @param {JSON} timeFilterOptions The constraints on start_time
 * @returns Array of jsons representing game info.
 */
async function getUserData(residentProfiles = null,unitDetails = null,timeFilterOptions = null){
    let filterOptions = {};
    if (timeFilterOptions !== null) filterOptions.start_time = timeFilterOptions;
    if (residentProfiles && residentProfiles.length > 0) filterOptions.user_id = residentProfiles.map(resident => resident.id);
    if (unitDetails && unitDetails.length > 0) filterOptions.unit_id = unitDetails.map(unit => unit.id);
    if (filterOptions.user_id && filterOptions.unit_id) {
        filterOptions[Op.or] = [{user_id: filterOptions.user_id}, {unit_id: filterOptions.unit_id}];
        delete filterOptions.user_id;
        delete filterOptions.unit_id;
    }
    //console.log(filterOptions)
    return await race_with_me_games.findAll({
        where: filterOptions,
        order: [
            ['start_time', 'ASC']
        ]
    });
}

/**
 * Gets the speed array for a video given it's details.
 * @param {JSON} video Represents one video/row of race_with_me_games
 * @returns An array of that video's speeds
 */
async function getSpeedArray(video) {
    let data = await race_with_me_data.findAll({
        where: {
            'unit_id': video.unit_id,
            'timestamp': {
                [Op.gte]: video.start_time, // lower bound, inclusive
                [Op.lte]: video.end_time // upper bound, inclusive
            }
        },
        order: [
            ['timestamp', 'ASC']
        ]
    });
    data = data.map(row => row.dataValues);
    let speedArray = [];
    for(let i = 0; i < data.length; i++) {
        // Distance per second from 5 second interval, converted to m/h then to km/h
        speedArray.push(data[i].pedals*peddleToDistanceMultiplier/5*3600/1000);
    }
    return speedArray;
}

module.exports.createGames = createGames;
module.exports.getGames = getGames;
module.exports.getSpeedArray = getSpeedArray;