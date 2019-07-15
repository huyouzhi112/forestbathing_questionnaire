const { Joi } = require('celebrate');  

exports.linked_accounts_POST_link_user_resident_schema = Joi.object().keys({ 
	username: Joi.string().token().max(30).min(6), 
    password: Joi.string().max(30).min(6)
}).with('linked_account_id','resident_id')