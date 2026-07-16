export const profile = (req, res) => {

    return res.json({

        success: true,

        message: "Token valid.",

        user: req.user,

    });

};