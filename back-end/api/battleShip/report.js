"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')
const BattleShipEventsSQL = require('../../sql/src/models/battleShip/events')
const BattleShipSessionSQL = require('../../sql/src/models/battleShip/sessions')
// Import helper function
const checkAuth = require('../../middleware/check-auth')
const global = require('../../controllers/globals');
const errors_list = require('../../controllers/errors');

router.get('/getUsers',checkAuth,
    async function (req, res) {
        if(req.userData.user_type != global.battle_ship.admin && req.userData.user_type != global.system) {
            return res.status(403).json({
                success: false,
                message:"Unauthorized"
            })
        }
        try {
            const users = await UserSQL.findAll({
                attributes: { include:['id', 'username']}
            })
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                users
            });
        } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

function treatAsUTC(date) {
    let result = new Date(date);
    result.setMinutes(result.getMinutes() - result.getTimezoneOffset());
    return result;
}

function daysBetween(startDate, endDate) {
    let millisecondsPerDay = 24 * 60 * 60 * 1000;
    return (treatAsUTC(endDate) - treatAsUTC(startDate)) / millisecondsPerDay;
}


router.get('/:dataType/:id',checkAuth,
    async function (req, res) {
        try {
            if( req.userData.user_type != global.battle_ship.admin && 
                req.userData.user_type != global.system && 
                req.userData.userID != req.params.id) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            const dataType = req.params.dataType
            const id = req.params.id
            let data = null, userData = null
            if(dataType == "user-data"){
                data = await BattleShipSessionSQL.findAll({
                    where:{
                        userId: id
                    },
                    order: [
                        ['timestamp', 'ASC']
                    ],
                })
                userData = await UserSQL.findByPk(id)
            }
            let timesPlayed = 0, totalTime = 0 , totalEquipmentsUsed = new Set(), equips = {}, energyBurnt = {}
            let newWeekDataMinutes = [], newYearDataMinutes = [];
            let newWeekDataSessions = [], newYearDataSessions = [];
            newWeekDataMinutes.push(new Array(7).fill(0))
            newWeekDataSessions.push(new Array(7).fill(0))
            newYearDataMinutes.push(new Array(12).fill(0))
            newYearDataSessions.push(new Array(12).fill(0))
            let startYear;
            let currYear;
            let currYearIndex = 0;
            let firstTime = true, startDate;
            let time = 0
            let startTime = 0
            let sundays = []
            if(data && data.length >0)
            {
                timesPlayed = data.length
                for(let i=0;i<data.length;i++){
                    totalTime += data[i].duration
                    totalEquipmentsUsed.add(data[i].unitId)
                    if(!equips[data[i].unitType])
                        equips[data[i].unitType] = 1
                    else
                        equips[data[i].unitType] += 1
                    let sessionEvents = await BattleShipEventsSQL.findAll({
                        where:{sessionId : data[i].sessionId}
                    })
                    energyBurnt[data[i].level] = sessionEvents.map(event=>event.activeEnergyBurned||0)
                    time = data[i].timestamp
                    if (firstTime === true) { // set startDate as the Sunday of the week with first recorded data
                        startDate = time;
                        startYear = startDate.getUTCFullYear();
                        currYear = startYear;
                        if (startDate.getUTCDay() !== 0) // not Sunday
                            startDate.setDate(startDate.getUTCDate() - startDate.getUTCDay())
                        startDate.setHours(0, 0, 0) // set exact time to midnight local time
                    }

                    let dateGap = Math.floor(daysBetween(startDate, time)) // calculation based on startDate midnight local time and local time of video event

                    let arraysToAppend = 0;
                    if (Math.floor(dateGap/7) + 1 > newWeekDataMinutes.length)
                        arraysToAppend = Math.floor(dateGap/7) + 1 - newWeekDataMinutes.length
                    for (let i = 0; i < arraysToAppend; i++) {
                        newWeekDataMinutes.push(new Array(7).fill(0))
                        newWeekDataSessions.push(new Array(7).fill(0))
                        // newWeekDataSpeedInstances.push(new Array(7).fill(0))
                    }
                    
                    let correspondingWeek = Math.floor(dateGap/7)
                    let correspondingDay = dateGap % 7
                    // console.log(dateGap + ": " + correspondingWeek + ", " + correspondingDay)
                    
                    if (firstTime === true)
                        firstTime = false;
                    if (time > startTime) {
                        newWeekDataMinutes[correspondingWeek][correspondingDay] += data[i].duration
                        newWeekDataSessions[correspondingWeek][correspondingDay]++
                        // newWeekDataSpeedInstances[correspondingWeek][correspondingDay]++

                        if (time.getUTCFullYear() !== currYear) {
                            newYearDataMinutes.push(new Array(12).fill(0))
                            newYearDataSessions.push(new Array(12).fill(0))
                            // newYearDataSpeedInstances.push(new Array(12).fill(0))
                            currYear = time.getUTCFullYear()
                            currYearIndex++
                        }

                        newYearDataMinutes[currYearIndex][time.getUTCMonth()] += data[i].duration
                        newYearDataSessions[currYearIndex][time.getUTCMonth()]++
                        // newYearDataSpeedInstances[currYearIndex][time.getUTCMonth()]++

                        // totalTime += time - startTime
                        startTime = 0
                    }
                }
                // List of Sundays, since week data begins on a Sunday
                // https://stackoverflow.com/questions/53094788/get-a-list-of-sundays-for-next-three-months
                let sunday = startDate
                // sunday.setDate(sunday.getDate() + 7 - sunday.getDay());

                for (let i = 0; i < newWeekDataMinutes.length; i++) {
                    // console.log(sunday.toLocaleString());
                    sundays.push(new Date(sunday.getTime()));
                    sunday.setDate(sunday.getDate() + 7);
                }
            }
            return res.status(200).json({
                success: true,
                message: 'User data fetched successfully',
                userData:{
                    timesPlayed,
                    totalTime,
                    totalEquipmentsUsed : totalEquipmentsUsed.size,
                    equips,
                    energyBurnt,
                    newWeekDataMinutes,
                    newYearDataMinutes,
                    newWeekDataSessions,
                    newYearDataSessions,
                    sundays,
                    startYear,
                    level : userData.level
                }
            });
        } catch (error) {
            console.log(error)
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

module.exports = router;