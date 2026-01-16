
import jwt from 'jsonwebtoken';

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 */
export const auth = function (req, res, next) {
    try {
        const tokenHeader = req.headers['authorization'];
        if (!tokenHeader) {
            return next();
        };
        if (!(tokenHeader.startsWith('Bearer'))) {
            return res.status(401).json({ error: "Token must begin with 'Bearer'" });
        };
        const token = tokenHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        console.log(decoded);
        return next();

    } catch (err) {
        return next();
    }

}

export const ensureAuthenticated = function (req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: "You must logIN to access!" });
    }
    return next();
}