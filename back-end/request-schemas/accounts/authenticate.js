"use strict";

const { Joi } = require('celebrate');  

exports.login = Joi.object().keys({ 
	username: Joi.string().trim().max(30).min(4).alphanum().required(), 
    password: Joi.string().trim().max(30).min(4).required()
})
exports.login_with_email = Joi.object().keys({ 
	username: Joi.string().trim().email().required(), 
    password: Joi.string().trim().max(30).min(4).required()
})
exports.change_password = Joi.object().keys({ 
    current_password: Joi.string().trim().max(30).min(4).required(), 
    new_password: Joi.string().trim().max(30).min(4).required()
})