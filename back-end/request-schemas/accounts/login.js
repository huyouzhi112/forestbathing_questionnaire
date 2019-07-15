const { Joi } = require('celebrate');  

exports.login = Joi.object().keys({ 
	username: Joi.string().token().max(30).min(6).required(), 
    password: Joi.string().max(30).min(4).required()
})