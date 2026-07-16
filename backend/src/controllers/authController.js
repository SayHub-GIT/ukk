import {
    registerService,
    verifyEmailService,
    loginService,
} from "../services/authService.js";

const validateCaptcha = (req) => {
  const answer = req.body.captcha_answer;
  const expected = req.session?.captchaAnswer;

  if (!expected || String(answer).trim() !== String(expected).trim()) {
    return {
      success: false,
      status: 400,
      message: "Captcha is incorrect.",
    };
  }

  delete req.session.captchaAnswer;
  return { success: true };
};

export const register = async (req, res) => {
  try {
    const captcha = validateCaptcha(req);

    if (!captcha.success) {
      return res.status(captcha.status).json(captcha);
    }
    const result = await registerService(req.body);

    return res.status(result.status).json(result);

  } catch (err) {

    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });

  }
};

export const verifyEmail = async (req, res) => {

    try {

        const result = await verifyEmailService(
            req.params.token
        );

        return res
            .status(result.status)
            .json(result);

    } catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

export const login = async (req, res) => {

  try {
    const captcha = validateCaptcha(req);

    if (!captcha.success) {
      return res.status(captcha.status).json(captcha);
    }

    const result = await loginService(req.body);

    return res
      .status(result.status)
      .json(result);

  } catch (err) {

    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });

  }

};

