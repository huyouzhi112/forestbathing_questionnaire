var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerSchema = new mongoose.Schema({
  user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
  gameID: Number,
  datetime: Date,
  interactions:[{
    moleType:String,
    responseTime:Number, 
    hitType:String,
    ruleSwitch:Number, 
    holeProb:String, 
    waitTime:Number
  }]
})

module.exports = mongoose.model('CognitiveCentivizer', cognitiveCentivizerSchema)
