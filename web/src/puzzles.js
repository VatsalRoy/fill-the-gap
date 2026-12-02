// The ready-made puzzles, hand-picked from the real test set (data/infill_test.jsonl) with
// `python -m server.pick_puzzles`. The first one is also shown in the hero.
// `gold` is the code that was hidden; the server works out its length in tokens, so every model is
// told the true gap length (same rule as the evaluation). `choices` are the visitor's guess options.
// `n` is only a hint shown before the first run.
export const EX = [
    {
      // line-0063: diffusion uses the lines below; the other two start writing a docstring
      label: "The setup line", type: "line", n: 5,
      prefix: "def __init__(self, val, id_type, book):\n    ",
      suffix: "\n    self.type = id_type\n    self.book = book",
      gold: "self.val = val",
      choices: ["return val", "self.val = val", "self.id = id_type"],
    },
    {
      // line-0145: `value` is only used below the gap, so only the models that read the ending can name it.
      // Checked on the live API: diffusion right at Careful and Fast, both others wrong.
      label: "The missing value", type: "line", n: 6,
      prefix: "def encoder(tokeniser):\n    ",
      suffix: "\n\n    if value not in ('text', 'json'):\n        raise ValueError('\"%s\" is an invalid option' % value)\n    return value",
      gold: "value = tokeniser()",
      choices: ["return tokeniser.get()", "value = tokeniser()", "value = 'text'"],
    },
    {
      // line-0187: an honest loss - ChatGPT-style gets it, diffusion copies the line below
      label: "The motor pins", type: "line", n: 11,
      prefix: "def unhold(self):\n    GPIO.output(self.a1,0);\n    ",
      suffix: "\n    GPIO.output(self.b1,0);\n    GPIO.output(self.b2,0);",
      gold: "GPIO.output(self.a2,0);",
      choices: ["GPIO.output(self.b1,0);", "GPIO.output(self.a1,1);", "GPIO.output(self.a2,0);"],
    },
  ];
  
  export const OWN_DEFAULT = `def greet(name):
      message = "Hello, " + <FILL>
      return message
  `;
  
  /** Split the visitor's code at the single <FILL> marker. */
  export function splitOwn(code) {
    const count = code.split("<FILL>").length - 1;
    if (count !== 1) {
      return { ok: false, prefix: code, suffix: "", error: count === 0 ? "Put <FILL> where the gap should be." : "Use exactly one <FILL> marker." };
    }
    const [prefix, suffix] = code.split("<FILL>");
    if (code.length > 2000) return { ok: false, prefix, suffix, error: "Keep it under 2,000 characters: the models only read about 240 tokens." };
    return { ok: true, prefix, suffix };
  }