'use strict';

const { Joi } = require('celebrate');

//objects
const pedal = Joi.object().keys({ 
    time_stamp: Joi.string().isoDate(),
    pedalling_rate: Joi.number(),
    playback_rate: Joi.number(),
});

//create new sessions
exports.game_session_POST_schema = Joi.object().keys({
    pedals: Joi.array().items(pedal),
    start_time: Joi.string().isoDate(),
    finish_time: Joi.string().isoDate(),
    video_stop_time: Joi.string().isoDate(),
    session_id: Joi.string().guid(),
    gameVideoId: Joi.string().guid(),
    isReplay: Joi.boolean(),
});

const scrolled_video = Joi.object().keys({
    time_stamp: Joi.string().isoDate(),
    gameVideoId: Joi.string().guid(),
});

exports.lobby_session_POST_schema = Joi.object().keys({
    scrolled_videos: Joi.array().items(scrolled_video),
    time_entered: Joi.string().isoDate(),
    exit_time: Joi.string().isoDate(),
    loginId: Joi.string().guid(),
})