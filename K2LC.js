class K2LClient {

	constructor(serverUrl = 'http://localhost:14100', appName = 'unknown-app', authToken = null) {



		this.serverUrl = serverUrl
		this.appName = appName
		this.authToken = authToken
	}

	async log(level, message, additionalData = {}) {

		try {

			const headers = {

				'Content-Type': 'application/json'
			}

			if (this.authToken) {

				headers['Authorization'] = `Bearer ${this.authToken}`
			}

			const response = await fetch(`${this.serverUrl}/api/log`, {
				method: 'POST',
				headers,
				body: JSON.stringify({
					level,
					message,
					app_name: this.appName,
					additional_data: additionalData
				})
			})

			if (response.status === 401 || response.status === 403) {

				throw new Error('Authentication failed')
			}

			return await response.json()

		} catch (error) {

			console.error('Failed to send log:', error.message)
			console[level]?.(`[${this.appName}] ${message}`, additionalData)

		}
	}

	info(message, data = {}) {

		return this.log('info', message, data)
	}

	warn(message, data = {}) {

		return this.log('warn', message, data)
	}

	error(message, data = {}) {

		return this.log('error', message, data)
	}

	debug(message, data = {}) {

		return this.log('debug', message, data)
	}
}

//ура синглтон
let loggerInstance = null

function createLogger(serverUrl, appName, authToken = null) {

	if (!loggerInstance) {

		loggerInstance = new K2LClient(serverUrl, appName, authToken)
	}
	return loggerInstance
}

module.exports.createLogger = createLogger