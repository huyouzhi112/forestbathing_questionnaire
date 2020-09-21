const { createLogger, transports, format } = require('winston');


const _transports = {
    console: new transports.Console({ level: 'warn' }),
    file: new transports.File({ filename: '/var/log/centivizer.log', level: 'error' })
};

const logger = createLogger({
  format: format.combine(
    format.errors({ stack: true }),
    format.timestamp(),
    format.printf(({ level, message, timestamp, stack }) => {
        if (stack) {
            // print log trace 
            return `${timestamp} ${level}: ${message} - ${stack}`;
        }
        return `${timestamp} ${level}: ${message}`;
    }),
  ),
  transports: [_transports.console, _transports.file]
});

if (process.env.DEBUG === 'TRUE') {
    _transports.console.level = 'debug'
  }
module.exports = logger;
