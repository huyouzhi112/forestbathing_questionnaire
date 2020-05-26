"use strict";

const { Joi } = require('celebrate');  

exports.login = Joi.object().keys({ 
	username: Joi.string().max(30).min(4).alphanum().required(), 
    password: Joi.string().max(30).min(4).required()
})
exports.change_password = Joi.object().keys({ 
    current_password: Joi.string().max(30).min(4).required(), 
    new_password: Joi.string().max(30).min(4).required()
})