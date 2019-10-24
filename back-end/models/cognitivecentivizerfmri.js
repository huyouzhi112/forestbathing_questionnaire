var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerFMRISchema = new mongoose.Schema({
    guest_id: String, // datetime + name or something 
    age: Number,
    sessionNumber: Number,
    participantName: String,
    gameID: Number,
    datetime: Date,
    interactions: [{
        timeUp: Number,
        responseTime: Number,
        hitType: String,
        targetHole: Number,
        holeRow: Number,
        holeColumn: Number,
        currentScore: Number,
        triggers: Array,
        timeSinceTrigger: Number,
    }],
    triggers: [{
        time: Number,
        trigger: Number
    }],
    finalScore: Number,
    gameVersion: String,
    ip_address:String // FRMI
}/* ,{ autoIndex: false } */)
cognitiveCentivizerFMRISchema.index({guest_id:1}); // schema level
module.exports = mongoose.model('CognitiveCentivizerFMRI', cognitiveCentivizerFMRISchema)
