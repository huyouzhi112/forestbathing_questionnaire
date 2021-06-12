"use strict";

const { Joi } = require('celebrate');  

exports.notifications_POST_schema = Joi.object().keys({ 
	userType: Joi.string().required(),             
    userId: Joi.string().guid().required(),

    hasLinkedRequest: Joi.boolean(),    
    requestType: Joi.string(),          //request, if any, that the notif is linked to
    requestId: Joi.string().guid(),

    senderType: Joi.string(),
    senderId: Joi.string().guid(),

    // hasBeenRead: Joi.boolean(),      //default to false

    message: Joi.string(),              //notif message 

    hasRedirect: Joi.boolean(),         //optional: clicking on the notif takes you to this page
    redirect: Joi.string(),             //note: holds names like "friends" instead of actual URLs
}); 