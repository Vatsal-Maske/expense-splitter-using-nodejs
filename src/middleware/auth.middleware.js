const jwt = require('jsonwebtoken');


const authtMiddleware = (req, res, next) => {
    try{

        const authHeader = req.headers.authorization;


        if(!authHeader){
            return res.status(401).json({
                success: false,
                message: 'Autherization header is missing'});
        }


        const token = authHeader.split(' ')[1];


        if(!token){
            return res.status(401).json({
                success: false,
                message: 'Token is missing'
            });
        }

        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        req.user = decoded;

        next();

    }catch(err){
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
};
module.exports = authtMiddleware;