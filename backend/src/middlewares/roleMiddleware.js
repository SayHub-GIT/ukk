export const authorize = (...roles) => {

    return (req, res, next) => {

        console.log("Role JWT :", req.user.role);
        console.log("Role Allowed :", roles);

        if (!roles.includes(req.user.role)) {

            return res.status(403).json({
                success:false,
                message:"Forbidden."
            });

        }

        next();

    };

};