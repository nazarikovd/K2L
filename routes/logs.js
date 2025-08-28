const express = require('express')
const router = express.Router()
const path = require('path')

module.exports = (db) => {

	router.post('/', (req, res) => {

		try {

			const { level, message, app_name, additional_data } = req.body
			const logId = db.addLog(level, message, app_name, additional_data)

			res.json({ success: true, id: logId })

		} catch (error) {
			res.status(500).json({ success: false, error: error.message })
		}
	})


	router.get('/', (req, res) => {

		try {

			const { limit=100, offset=0, app_name, level } = req.query
			const logs = db.getLogs(parseInt(limit), parseInt(offset), app_name, level)

			res.json(logs)

		} catch (error) {
			res.status(500).json({ error: error.message })
		}
	})


	router.get('/count', (req, res) => {

		try {

			const { app_name } = req.query
			const count = db.getLogCount(app_name)

			res.json({ count })

		} catch (error) {
			res.status(500).json({ error: error.message })
		}
	})


	router.get('/clear', (req, res) => {

		try {

			const { days=30 } = req.query
			db.clearOldLogs(parseInt(days))

			res.json({ success: true })

		} catch (error) {
			res.status(500).json({ error: error.message })
		}
	})

	return router
}