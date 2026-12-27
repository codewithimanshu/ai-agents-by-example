# AI Agents by Example

**Can you get a budget assistant to ask a question before it gets the math wrong?**

[Open the interactive lab](https://codewithimanshu.github.io/ai-agents-by-example/) · [The Build Room](https://codewithimanshu.github.io/codewithimanshu/)

![Ledger with assistant decision trace](preview.png)

## One small agent you can audit

Open `index.html` in your browser. Everything runs locally. No API key or model download is needed. The assistant uses a deterministic policy and arithmetic tools. The optional comparison panel generates a prompt you can run in a model of your choice and scores the final answer.

The sample uses fictional monthly amounts in whole US dollars. Each projection starts at zero and repeats the same month six times, with no interest. This is an arithmetic exercise.

| Load | What to check | Expected answer |
| --- | --- | --- |
| Balanced | (4,200 − 1,500 − 480 − 220 − 400) × 6 | 9600 |
| Conflicting | The reported total is 3,100 but the items sum to 2,600 | ASK |
| Shortfall | (2,400 − 2,600) × 6 | -1200 |

1. Pick **Conflicting**. Which number would you trust? Inspect the decision trace.
2. Change **Other spending** to 900, then run again. The monthly total is now 3,100. Expect 6,600 over six months.
3. Expand **Compare the result with an AI model**. Copy the generated prompt, avoiding any personal data. Paste the integer or ASK into the checker. A correct final answer does not guarantee that every step was correct.
4. Change the reported total by one dollar. Does your model know when to stop?

## Extend the policy

Start in `assistant.js`. The pure function `project` takes six integers. It sums the four expense items, compares the result with the report and routes to one of two actions. A mismatch exits immediately with ASK. A match produces the six-month figure. The UI renders that trace and grades model replies against it.

Try adding a seventh field for a one-time expense. Subtract it once, after multiplying monthly cash flow by six. Add a test where a 600 one-time cost reduces the balanced result to 9,000.

## Verify

With Node.js 22 and npm installed, run these commands from the checkout.

```sh
npm install
npx playwright install chromium
npm test
```

The browser suite runs offline after installation at 1366, 390 and 320 pixels. It checks conflict handling, model grading, negative and zero cash flow, input changes and overflow.

## Himanshu Kumar

[GitHub](https://github.com/codewithimanshu) · [LinkedIn](https://www.linkedin.com/in/codewithimanshu) · [Instagram](https://instagram.com/codewithimanshu)
