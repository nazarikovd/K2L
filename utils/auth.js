module.exports = (authTokens) => {

	return (req, res, next) => {

		let token = null
	  
		const authHeader = req.headers.authorization
	  
		if (authHeader){

			const [scheme, headerToken] = authHeader.split(' ')

			if (scheme === 'Bearer' && headerToken){

				token = headerToken

			}
			
		} else if (req.query.token){

			token = req.query.token

		}
	  
		if (!token){

			return res.status(401).json({
				error: 'Authorization required'
			})
			
		}
	  
		if (!authTokens.has(token)){

			return res.status(403).json({ error: 'Invalid token' })

		}
	  
		req.authToken = token
		next()
		
	}
}