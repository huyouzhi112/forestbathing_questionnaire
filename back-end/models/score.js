var mongoose = require('mongoose')
var validator = require('validator')

var scoreSchema = new mongoose.Schema({
    sessionID: {
        type: String,
        required: true
    },
    residentID: {
        type: String,
        required: true
    },
    age: Number,
    groupID: String,
    dateTime: Date,
    cognitiveSpeed: {
        type: Number,
        default: -1
    },
    workingMemory: {
        type: Number,
        default: -1
    },
    responseInhibition: {
        type: Number,
        default: -1
    }
})

module.exports = mongoose.model('Score', scoreSchema);