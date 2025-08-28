const rateLimit = require('express-rate-limit')

const tokenLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 20,
	message: { error: "Sorry, im tired" },
	skipSuccessfulRequests: true,
})

module.exports = {
	tokenLimiter
}