"use strict";

const { Joi } = require('celebrate');  

exports.groups_POST_schema = Joi.object().keys({ 
	group_name: Joi.string().required().max(50).min(3), // max(numberOfCharacters)
	description: Joi.string().max(20000),
	staff_ids: Joi.array().items(Joi.string()), //mongodb id are 24 characters
	resident_ids: Joi.array().items(Joi.string())/* , //mongodb id are 24 characters
	affiliation_id:Joi.string().length(36) */
})//.error(new Error("Unable to create new group"));  
exports.groups_PUT_groupID_schema = Joi.object().keys({ 
	group_name: Joi.string().required().max(50).min(3), // max(numberOfCharacters)
	description: Joi.string(),
})
exports.groups_PUT_DELETE_StaffID_Schema = Joi.object().keys({ 
	groupID: Joi.string(), //mongodb id are 24 characters
	staffID: Joi.string()
})
exports.groups_PUT_DELETE_ResidentID_Schema = Joi.object().keys({ 
	groupID: Joi.string(), //mongodb id are 24 characters
	residentID: Joi.string()
})