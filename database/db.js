const Database = require('better-sqlite3')
const path = require('path')

module.exports = class K2LDatabase {

	constructor() {

		this.db = new Database(path.join(__dirname, 'k2l.db'))
		this._init()
	}

	_init() {

		this.db.pragma('journal_mode = WAL')

		this.db.exec(`
			CREATE TABLE IF NOT EXISTS logs (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
				level TEXT,
				message TEXT,
				app_name TEXT,
				additional_data TEXT
			)
		`)

		this.db.exec('CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON logs(timestamp)')
		this.db.exec('CREATE INDEX IF NOT EXISTS idx_logs_app_name ON logs(app_name)')
		this.db.exec('CREATE INDEX IF NOT EXISTS idx_logs_level ON logs(level)')

		this.setupShutdown()
	}

	addLog(level, message, appName, additionalData = {}) {

		const stmt = this.db.prepare(`
			INSERT INTO logs (level, message, app_name, additional_data) 
			VALUES (?, ?, ?, ?)
		`)
		
		const result = stmt.run(level, message, appName, JSON.stringify(additionalData))
		return result.lastInsertRowid
	}

	getLogs(limit = 100, offset = 0, appName = null, level = null) {

		if (appName) {

			if(level){

				return this.db.prepare(`
					SELECT * FROM logs 
					WHERE app_name = ? AND level = ?
					ORDER BY timestamp DESC 
					LIMIT ? OFFSET ?
				`).all(appName, level, limit, offset)

			}else{

				return this.db.prepare(`
					SELECT * FROM logs 
					WHERE app_name = ? 
					ORDER BY timestamp DESC 
					LIMIT ? OFFSET ?
				`).all(appName, limit, offset)
			}

		} else {

			if(level){

				return this.db.prepare(`
					SELECT * FROM logs 
					WHERE level = ?
					ORDER BY timestamp DESC 
					LIMIT ? OFFSET ?
				`).all(level, limit, offset)

			}else{
				
				return this.db.prepare(`
					SELECT * FROM logs 
					ORDER BY timestamp DESC 
					LIMIT ? OFFSET ?
				`).all(limit, offset)
			}

		}
	}

	getStats() {

		return this.db.prepare(`
			SELECT 
				app_name,
				level,
				COUNT(*) as count,
				MAX(timestamp) as last_entry
			FROM logs 
			GROUP BY app_name, level
		`).all()
	}

	getLogCount(appName = null) {

		if (appName) {

			return this.db.prepare(`
				SELECT COUNT(*) as total FROM logs 
				WHERE app_name = ?
			`).get(appName).total

		} else {

			return this.db.prepare(`
				SELECT COUNT(*) as total FROM logs
			`).get().total
		}
	}

	getApps() {
		return this.db.prepare(`
			SELECT 
				app_name,
				COUNT(*) as log_count,
				MAX(timestamp) as last_log_time
			FROM logs
			GROUP BY app_name
			ORDER BY app_name
		`).all();
	}

	clearOldLogs(days = 30) {

		this.db.prepare(`
			DELETE FROM logs 
			WHERE timestamp < datetime('now', ?)
		`).run(`-${days} days`)
	}

	setupShutdown() {

		process.on('exit', () => {

			this.db.close()
			console.log('Database connection closed on exit')
		})

		process.on('SIGINT', () => {

			this.db.close()
			console.log('Database connection closed on SIGINT')
			process.exit(0)
		})

		process.on('uncaughtException', (err) => {
			
			console.error('Uncaught exception:', err)
			this.db.close()
			process.exit(1)
		})
	}
}