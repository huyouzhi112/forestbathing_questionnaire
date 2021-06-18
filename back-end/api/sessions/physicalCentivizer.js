"use strict";

const express = require('express');
const router = express.Router();

const getipaddress = require('../../controllers/getIPaddress');
const race_with_me_session = require('../../sql/src/models/physical_centivizer/race_with_me_session')
const race_with_me_events = require('../../sql/src/models/physical_centivizer/race_with_me_events')

router.route('/')
.post(async (req,res)=>{
    try {
        const game_data = req.body
        const session_data = await race_with_me_session.create({
            ip_address: getipaddress.getIp(req),
            user_id: game_data.userID,
            start_time: game_data.start_time, 
            end_time: game_data.end_time,
            video: game_data.videoPlayed.videoName
        });
        let events = [];
        game_data.eventList.forEach(event => {
            events.push({
                session_id: session_data.dataValues.session_id,
                interaction: event.interaction,
                timestamp: event.timestamp,
                typeOfInteraction: event.typeOfInteraction,
                elapsedTime: event.elapsedTime
            })
        })
        const events_data = await race_with_me_events.bulkCreate(events);
        return res.status(201).json({
            success: true,
            message:"Data received successfully"
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
        })
    }
})
module.exports = router;