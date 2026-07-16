export const dashboard = (req, res) => {

    res.json({

        success: true,

        message: "Selamat datang Admin.",

        user: req.user,

    });

};