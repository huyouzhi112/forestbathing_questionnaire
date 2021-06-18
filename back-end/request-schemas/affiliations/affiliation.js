"use strict";

const { Joi } = require('celebrate');

exports.affiliations_POST_schema=Joi.object().keys({ 
    affiliation_name: Joi.string().trim().min(1).max(50),
    address: Joi.string().trim().min(1).max(50),
    permission_staff_create_group:Joi.boolean(),
    permission_staff_edit_group:Joi.boolean(),
    permission_staff_delete_group:Joi.boolean(),
    permission_staff_only_view_groups_and_residents_apart_of:Joi.boolean(),
    permission_staff_create_linked:Joi.boolean(),
    permission_staff_edit_linked:Joi.boolean(),
    permission_staff_delete_linked:Joi.boolean(),
    permission_staff_create_resident:Joi.boolean(),
    permission_staff_edit_resident:Joi.boolean(),
    permission_staff_delete_resident:Joi.boolean(),
    permission_staff_create_staff:Joi.boolean(),
    permission_staff_edit_staff:Joi.boolean(),
    permission_staff_delete_staff:Joi.boolean(),
});
