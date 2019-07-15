const { Joi } = require('celebrate');  

exports.login = Joi.object().keys({ 
	username: Joi.string().token().max(30).min(6), 
    password: Joi.string().max(30).min(6)
})