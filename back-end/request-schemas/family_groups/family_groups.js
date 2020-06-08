"use strict";

const { Joi } = require('celebrate');  

exports.family_groups_POST_schema = Joi.object().keys({ 
	name: Joi.string().required().max(50).min(3), // max(numberOfCharacters)
	description: Joi.string().max(500),
	EP_ids: Joi.array().items(Joi.string().guid()).required(), 
    EPAU_ids: Joi.array().items(Joi.string().guid()).required(),
    ENPAU_ids: Joi.array().items(Joi.string().guid()).required(),
    resident_ids: Joi.array().items(Joi.string().guid()).required(),
    managerId: Joi.string().guid(),
}); 

exports.family_groups_PUT_name_schema = Joi.object().keys({ 
	description: Joi.string().max(500),
});

exports.family_groups_DELETE_remove_members_schema = Joi.object().keys({ 
    EP_ids: Joi.array().items(Joi.string().guid()).required(), 
    EPAU_ids: Joi.array().items(Joi.string().guid()).required(),
    ENPAU_ids: Joi.array().items(Joi.string().guid()).required(),
    resident_ids: Joi.array().items(Joi.string().guid()).required(),
    manager_id: Joi.string().guid(),
});

exports.family_groups_manager_request_schema = Joi.object().keys({ 
    EP_ids: Joi.array().items(Joi.string().guid()).required(), 
    EPAU_ids: Joi.array().items(Joi.string().guid()).required(),
    ENPAU_ids: Joi.array().items(Joi.string().guid()).required(),
    resident_ids: Joi.array().items(Joi.string().guid()).required(),
});

exports.family_groups_outsider_request_schema = Joi.object().keys({ 
    outsider_id: Joi.string().guid().required(),
    outsider_type: Joi.string().required(),
});

// exports.groups_PUT_DELETE_StaffID_Schema = Joi.object().keys({ 
// 	groupID: Joi.string(), //mongodb id are 24 characters
// 	staffID: Joi.string()
// })
// exports.groups_PUT_DELETE_ResidentID_Schema = Joi.object().keys({ 
// 	groupID: Joi.string(), //mongodb id are 24 characters
// 	residentID: Joi.string()
// })