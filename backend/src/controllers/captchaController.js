const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const operators = [
  { symbol: "+", fn: (a, b) => a + b },
  { symbol: "-", fn: (a, b) => a - b },
  { symbol: "×", fn: (a, b) => a * b },
];

export const getCaptcha = (req, res) => {
  const left = randomInt(1, 12);
  const right = randomInt(1, 12);
  const operator = operators[randomInt(0, operators.length - 1)];

  const question = `${left} ${operator.symbol} ${right} = ?`;
  const answer = operator.fn(left, right);

  req.session.captchaAnswer = String(answer);
  req.session.save(() => {
    res.json({ success: true, question });
  });
};
