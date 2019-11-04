var mongoose = require('mongoose')

var logSchema = new mongoose.Schema({
    datetime:Date,
    activity:String,
    recievedDateTime:Date,
    log:Schema.Types.Mixed
})

module.exports = mongoose.model('Log', logSchema)
