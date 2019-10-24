var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerFridaySchema = new mongoose.Schema({
  guest_id: String, // datetime + name or something 
  age: Number,
  task: String, // N back what is n
  gameID: Number,
  datetime: Date,
  interactions: [{
    holeRow: Number,
    holeColumn: Number,
    responseTime: Number,
    // hitType:String,
    ruleSwitch: Number,
    holeProb: String,
    waitTime: Number,
    currentScore: Number,
    correctHit: Number,
    correctRejection: Number,

    falseAlarm: Number,
    miss: Number
  }],
  group:String,
  finalScore: Number,
  gameVersion: String,
  ip_address:String // Friday Lab
}/* ,{ autoIndex: false } */)
cognitiveCentivizerFridaySchema.index({ guest_id: 1}); // schema level
module.exports = mongoose.model('CognitiveCentivizerFriday', cognitiveCentivizerFridaySchema)
