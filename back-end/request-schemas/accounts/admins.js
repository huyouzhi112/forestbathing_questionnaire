const { Joi } = require('celebrate');  

/**
 * Need to update password,
 * i.e. checking password contains A-Z, a-z, 0-9, special characters with RegEx
 */

exports.admins_POST_schema = Joi.object().keys({ 
    username: Joi.string().alphanum().min(4).max(30).require(),
    password: Joi.string().alphanum().min(6).max(30).require(),
    first_name: Joi.string().require(),
    middle_name: Joi.string(),
    last_name: Joi.string().require(),
    birth_date: Joi.string().isoDate(),
    age: Joi.number(),
    gender: Joi.string(),
    email: Joi.string().email().require(),
    country: Joi.string(),
    // photo: Joi.string(),
    affiliation_id: Joi.array().items(Joi.string().alphanum().length(24)),
    subscription_status: Joi.boolean()
});

exports.admins_PUT_schema = Joi.object().keys({
    first_name: Joi.string().require(),
    middle_name: Joi.string(),
    last_name: Joi.string().require(),
    birth_date: Joi.string().isoDate(),
    age: Joi.number(),
    gender: Joi.string(),
    country: Joi.string()
    // photo: Joi.string(),
});
