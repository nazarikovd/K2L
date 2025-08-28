const express = require('express')
const router = express.Router()
const path = require('path')

module.exports = (db) => {

	router.get('/', (req, res) => {

		try {

			const stats = db.getStats()

			res.json(stats)

		} catch (error) {
			res.status(500).json({ error: error.message })
		}
	})

	return router

}