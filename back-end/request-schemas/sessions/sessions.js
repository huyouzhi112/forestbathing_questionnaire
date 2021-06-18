'use strict';

const { Joi } = require('celebrate');

//objects
const event = Joi.object().keys({ 
    time_stamp: Joi.string().isoDate(),
    playback_rate: Joi.number(),
});

//create new sessions
exports.game_session_POST_schema = Joi.object().keys({
    events: Joi.array().items(event),
    start_time: Joi.string().isoDate(),
    finish_time: Joi.string().isoDate(),
    video_stop_time_in_seconds: Joi.number(),
    session_id: Joi.string().guid(),
    // gameVideoId: Joi.string().guid(),
    gameVideoName: Joi.string(),
    isReplay: Joi.boolean(),
    pedals_per_second: Joi.number().precision(8),
});

const scrolled_video = Joi.object().keys({
    time_stamp: Joi.string().isoDate(),
    // gameVideoId: Joi.string().guid(),
    gameVideoName: Joi.string(),
});

exports.lobby_session_POST_schema = Joi.object().keys({
    scrolled_videos: Joi.array().items(scrolled_video),
    time_entered: Joi.string().isoDate(),
    exit_time: Joi.string().isoDate(),
    loginId: Joi.string().guid(),
})