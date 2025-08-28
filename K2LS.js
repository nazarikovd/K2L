const path = require('path')
const express = require('express')
const cors = require('cors')

const K2LDB = require(path.join(__dirname, 'database', 'db.js'))
const { tokenLimiter } = require(path.join(__dirname, 'utils', 'rate.js'))
const checkAuth = require(path.join(__dirname, 'utils', 'auth.js'))

const routes = require('./routes/main.js')

class K2LServer {

	constructor(port = 14100, authTokens = []) {

		this.port = port
		this.db = new K2LDB()
		this.app = express()
		this.authTokens = new Set(authTokens)
		
		this.setupMiddleware()
		this.setupRoutes()
		this.start()

	}

	setupMiddleware() {

		this.app.use(cors())
		this.app.use(express.json())

		this.app.use('/api/getApps', tokenLimiter)
		this.app.use('/api/log', tokenLimiter)
		this.app.use('/api/logs', tokenLimiter)
		this.app.use('/api/stats', tokenLimiter)
		this.app.use('/api/count', tokenLimiter)
		this.app.use('/api/clear', tokenLimiter)
	}

	setupRoutes() {
		const requireAuth = checkAuth(this.authTokens)
		this.app.use('/', routes(this.db, requireAuth))
	}

	addAuthToken(token) {
		this.authTokens.add(token)
		console.log(`Added auth token: ${token}`)
	}

	removeAuthToken(token) {
		this.authTokens.delete(token)
		console.log(`Removed auth token: ${token}`)
	}

	getAuthTokens() {
		return Array.from(this.authTokens)
	}

	start() {

		this.server = this.app.listen(this.port, () => {

			console.log(`K2LServer running on port ${this.port}`)
			console.log(`Authentication: ${this.authTokens.size > 0 ? 'ENABLED' : 'DISABLED'}`)

			if (this.authTokens.size > 0) {
				
				console.log(`Available tokens: ${this.getAuthTokens().join(', ')}`)
			}
		})
	}
}

module.exports = K2LServer

if (require.main === module) {
	const authTokens = process.env.K2L_AUTH_TOKENS ? 
		process.env.K2L_AUTH_TOKENS.split(',') : 
		['default-k2l-token']

	const server = new K2LServer(14100, authTokens)
}