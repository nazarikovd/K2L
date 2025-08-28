// routes/index.js
const express = require('express')
const router = express.Router()
const path = require('path')

const logs = require(path.join(__dirname, 'logs.js'))
const stats = require(path.join(__dirname, 'stats.js'))
const apps = require(path.join(__dirname, 'apps.js'))

module.exports = (db, requireAuth) => {

	router.get('/health', (req, res) => {

		res.json({ 
			status: 'ok', 
			timestamp: new Date().toISOString(),
			service: 'K2L Server'
		})

	})


	router.use('/api/logs', requireAuth, logs(db))
	router.use('/api/stats', requireAuth, stats(db))
	router.use('/api/getApps', requireAuth, apps(db))

	return router

}