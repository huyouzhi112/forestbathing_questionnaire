"use strict";

const { Joi } = require('celebrate');  

exports.groups_POST_schema = Joi.object().keys({ 
	group_name: Joi.string().trim().required().max(50).min(3), // max(numberOfCharacters)
	description: Joi.string().trim().max(20000),
	staff_ids: Joi.array().items(Joi.string().trim()), //mongodb id are 24 characters
	resident_ids: Joi.array().items(Joi.string().trim())/* , //mongodb id are 24 characters
	affiliation_id:Joi.string().length(36) */
})//.error(new Error("Unable to create new group"));  
exports.groups_PUT_groupID_schema = Joi.object().keys({ 
	group_name: Joi.string().trim().required().max(50).min(3), // max(numberOfCharacters)
	description: Joi.string().trim(),
})
exports.groups_PUT_DELETE_StaffID_Schema = Joi.object().keys({ 
	groupID: Joi.string().trim(), //mongodb id are 24 characters
	staffID: Joi.string().trim()
})
exports.groups_PUT_DELETE_ResidentID_Schema = Joi.object().keys({ 
	groupID: Joi.string().trim(), //mongodb id are 24 characters
	residentID: Joi.string().trim()
})