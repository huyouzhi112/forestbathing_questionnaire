var mongoose = require('mongoose')

var cleanLogSchema = new mongoose.Schema({
    datetime:Date,
    activity:String,
    recievedDateTime:Date,
    log:Object
})

module.exports = mongoose.model('CleanLog', cleanLogSchema)
