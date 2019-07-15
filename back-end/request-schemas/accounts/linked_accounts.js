const { Joi } = require('celebrate');  

exports.linked_accounts_POST_link_user_resident_schema = Joi.object().keys({ 
    // Checking for if fields exist will be done programmatically
	linked_account_id: Joi.string().alphanum().length(24), 
    resident_id: Joi.string().alphanum().length(24),
    user_id :Joi.string().alphanum().length(24),
}).with('linked_account_id','resident_id')
exports.linked_accounts_POST_user_accept_request_to_link_schema = Joi.object().keys({ 
	accept: Joi.string().required().alphanum().allow('accept','reject').required(),
    request_to_link :Joi.string().alphanum().length(24).required(),
})
exports.linked_accounts_PUT_remove_linkedAccountID_resUserID_schema = Joi.object().keys({ 
	linkedAccountID: Joi.string().alphanum().length(24).required(), 
	resUserID: Joi.string().alphanum().length(24).required()
})


/*
Cases:
Empty string, array = fix with length, min length, allow
Undefined fields = fix with required(), if(!req.body.field)
Wrong values = fix with programming (search in data base)
*/