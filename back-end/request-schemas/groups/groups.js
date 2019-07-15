const { Joi } = require('celebrate');  

exports.groups_POST_schema = Joi.object().keys({ 
	group_name: Joi.string().required().alphanum(), // max(numberOfCharacters)
	description: Joi.string(),
	staff_ids: Joi.array().items(Joi.string().alphanum().length(24)), //mongodb id are 24 characters
	resident_ids: Joi.array().items(Joi.string().alphanum().length(24))/* , //mongodb id are 24 characters
	affiliation_id:Joi.string().length(24) */
});  