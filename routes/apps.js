const express = require('express')
const router = express.Router()
const path = require('path')

module.exports = (db) => {

    router.get('/', (req, res) => {

        try {

            const data = db.getApps()

            res.json(data)

        } catch (error) {
            res.status(500).json({ success: false, error: error.message })
        }
    })

    return router

}