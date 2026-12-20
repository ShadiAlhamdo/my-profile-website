const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { canLogin } = require('../Config/features');

async function verifyToken(req,res,next) {
  const match = (req.headers.authorization || '').match(/^Bearer (\S+)$/);
  if (!match) return res.status(401).json({message:'Access denied. No token provided.'});
  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET_KEY, {algorithms:['HS256']});
    const user = await User.findById(decoded.id).select('isAdmin isAccountVerified');
    if (!canLogin(user) || !user.isAccountVerified) return res.status(403).json({message:'Access denied.'});
    req.user = {id:String(user._id),isAdmin:user.isAdmin===true};
  } catch {
    return res.status(401).json({message:'Invalid token or unavailable account.'});
  }
  next();
}
// Verify Token And Admin
function verifyTokenAndAdmin(req, res, next) {
    verifyToken(req, res, () => {
        if (req.user.isAdmin) {
            next();
        } else {
            res.status(403).json({ message: 'Access denied. Admins only.' });
        }
    })
}

// Verify Token Only User Him Self
function verifyTokenAndOnlyUser(req, res, next) {
    verifyToken(req, res, () => {
        if (req.user.id === req.params.id) {
            next();
        } else {
            res.status(403).json({ message: 'Access denied. You can only update your own profile.' });
        }
    })
}

// Virefy Token And Admin Or User Himself
function verifyTokenAndAdminOrUser(req, res, next) {
    verifyToken(req, res, () => {
        if (req.user.isAdmin || req.user.id === req.params.id) 
        {
            next();
            } 
            else
                {
                    res.status(403).json({ message: 'Access denied. You can only update your own profile or you must be an admin.' });
                }
    });
}

module.exports = { 
    verifyToken,
     verifyTokenAndAdmin,
     verifyTokenAndOnlyUser,
     verifyTokenAndAdminOrUser
};