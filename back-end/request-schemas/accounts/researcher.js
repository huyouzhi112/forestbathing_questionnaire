const { Joi } = require('celebrate');

exports.researcher_POST_schema = Joi.object().keys({ 
    username: Joi.string().alphanum().min(4).max(30).require(),
    password: Joi.string().alphanum().min(6).max(30).require(),
    first_name: Joi.string().require(),
    middle_name: Joi.string(),
    last_name: Joi.string().require(),
    email: Joi.string().email(),
    description: Joi.string()
});

exports.researcher_PUT_schema = Joi.object().keys({
    first_name: Joi.string(),
    middle_name: Joi.string(),
    last_name: Joi.string(),
    email: Joi.string().email(),
    description: Joi.string()
});