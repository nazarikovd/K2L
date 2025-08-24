const { createLogger } = require('./K2LC.js')

const logger = createLogger(
	'http://localhost:14100', 
	'K2LTESTAPP',
	'default-k2l-token'
)

logger.info('Приложение запущено', { version: '1.0.0' })
logger.error('Ошибка подключения к БД', { db: 'main', error: 'connection timeout' })
