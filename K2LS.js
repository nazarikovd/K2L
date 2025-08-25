const path = require('path')
const express = require('express')
const cors = require('cors')

const K2LDB = require(path.join(__dirname, 'database', 'db.js'))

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
	}

	requireAuth(handler) {

		return (req, res) => {

			let token = null
			
			const authHeader = req.headers.authorization

			if (authHeader) {

				const [scheme, headerToken] = authHeader.split(' ')

				if (scheme === 'Bearer' && headerToken) {

					token = headerToken

				}

			}else if(req.query.token){

				token = req.query.token
			}

			
			if (!token) {

				return res.status(401).json({ 
					error: 'Authorization required'
				})
			}
			
			if (!this.authTokens.has(token)) {
				return res.status(403).json({ error: 'Invalid token' })
			}
			
			req.authToken = token
			return handler(req, res)
		}

	}

	setupRoutes() {

		this.app.get('/api/getApps', this.requireAuth((req, res) => {

			try {

				const data = this.db.getApps()
				res.json(data)

			} catch (error) {
				res.status(500).json({ success: false, error: error.message })
			}
		}))

		this.app.post('/api/log', this.requireAuth((req, res) => {

			try {

				const { level, message, app_name, additional_data } = req.body
				const logId = this.db.addLog(level, message, app_name, additional_data)
				res.json({ success: true, id: logId })

			} catch (error) {
				res.status(500).json({ success: false, error: error.message })
			}
		}))

		this.app.get('/api/logs', this.requireAuth((req, res) => {

			try {

				const { limit = 100, offset = 0, app_name, level } = req.query
				const logs = this.db.getLogs(parseInt(limit), parseInt(offset), app_name, level)
				res.json(logs)

			} catch (error) {
				res.status(500).json({ error: error.message })
			}
		}))

		this.app.get('/api/stats', this.requireAuth((req, res) => {

			try {

				const stats = this.db.getStats()
				res.json(stats)

			} catch (error) {
				res.status(500).json({ error: error.message })
			}
		}))

		this.app.get('/api/count', this.requireAuth((req, res) => {

			try {

				const { app_name } = req.query
				const count = this.db.getLogCount(app_name)
				res.json({ count })

			} catch (error) {
				res.status(500).json({ error: error.message })
			}
		}))

		this.app.get('/api/clear', this.requireAuth((req, res) => {

			try {

				const { days = 30 } = req.query
				this.db.clearOldLogs(parseInt(days))
				res.json({ success: true })

			} catch (error) {
				res.status(500).json({ error: error.message })
			}
		}))



		this.app.get('/health', (req, res) => {

			res.json({ 
				status: 'ok', 
				timestamp: new Date().toISOString(),
				service: 'K2L Server'
			})
		})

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