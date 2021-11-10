const nodemailer = require("nodemailer");

let transporter = nodemailer.createTransport({
	service: 'Gmail',
	auth: {
		user: 'centivizer.labs@gmail.com',
        pass: 'CentivizerPass1@'
	},
});

exports.sendEmail = function (address, message, htmlMessage) {
	transporter.sendMail({
		from: '"Centivizer 🧠"', // sender address
		to: address, // list of receivers
		subject: "Get on Quick!", // Subject line
		//text: message,
		html: htmlMessage
	}).then((info) => {
		console.log("Message sent: %s", info.messageId);
	}).catch(e => {
		console.log('Failed to send email', e.message)
	})


}