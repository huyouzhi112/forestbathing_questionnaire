"use strict";

const { Joi } = require('celebrate');  

// exports.family_groups_POST_schema = Joi.object().keys({ 
// 	group_name: Joi.string().required().max(50).min(3), // max(numberOfCharacters)
// 	description: Joi.string().max(20000),
// 	staff_ids: Joi.array().items(Joi.string()), //mongodb id are 24 characters
// 	resident_ids: Joi.array().items(Joi.string())/* , //mongodb id are 24 characters
// 	affiliation_id:Joi.string().length(36) */
// }) 
exports.family_groups_PUT_name_schema = Joi.object().keys({ 
	description: Joi.string(),
})
exports.family_groups_DELETE_remove_members_schema = Joi.object().keys({ 
    EP_ids: Joi.array().items(Joi.string().guid()), 
    EPAU_ids: Joi.array().items(Joi.string().guid()),
    ENPAU_ids: Joi.array().items(Joi.string().guid()),
    resident_ids: Joi.array().items(Joi.string().guid()),
}) 
// exports.groups_PUT_DELETE_StaffID_Schema = Joi.object().keys({ 
// 	groupID: Joi.string(), //mongodb id are 24 characters
// 	staffID: Joi.string()
// })
// exports.groups_PUT_DELETE_ResidentID_Schema = Joi.object().keys({ 
// 	groupID: Joi.string(), //mongodb id are 24 characters
// 	residentID: Joi.string()
// })