# Token optimization: where LLM spend goes and how to cut it

An LLM bill has two main lines: the tokens you send and the tokens you get back. The tokens you get back cost more. On Claude Opus 5.6, input is $4 per million tokens and output is $20 per million, so one output token costs the same as five input tokens.

I run the infrastructure for an LLM application with about 500 users, and cost is part of that job. This is the order I'd work in. The prices are from [Anthropic's pricing page](https://platform.claude.com/docs/en/about-claude/pricing) in December 2026. Other providers have their own rates, but you can do the same math.

## Log tokens per feature first

A monthly total can't tell you what to fix. Every API response includes a usage count, so save it with each request along with:

- the feature or endpoint that made the call
- the model
- input tokens, cached input tokens and output tokens
- whether the request finished the task or needed a retry

Then sort by cost. You need to know which feature spends the money before you change a prompt.

Use the provider's own token counter for estimates. Each model family splits text differently, so a counter built for one model gives wrong numbers for another.

## Cache the part that never changes

Most requests start with the same block of text: system prompt, tool definitions, reference material. Prompt caching lets the provider reuse that block, and you pay a lower rate for it.

Take a request with 8,000 tokens of fixed instructions, a 500-token question and a 600-token answer, on Opus 5.6:

| | Without a cache | With a cache hit |
|---|---|---|
| Fixed 8,000 tokens | $0.0320 | $0.0016 |
| Question, 500 tokens | $0.0020 | $0.0020 |
| Answer, 600 tokens | $0.0120 | $0.0120 |
| Total | $0.0460 | $0.0156 |

That is 66% less for the same answer. The first request costs a bit more, because writing to the 5-minute cache is billed at 1.25 times the input price. The second request already pays that back.

The cache matches from the start of the prompt, and it stops at the first difference. A timestamp on line one means nothing after it is reused. Put fixed content first and anything that changes per request last. Then check the cached token count in the response. If it stays at zero, something near the top of the prompt is changing.

## Stop resending the whole conversation

Chat APIs usually get the full history on every turn. If each turn adds 1,000 tokens, a 20-turn conversation holds 20,000 tokens of text, but you send 210,000 input tokens in total.

Caching lowers the price of that history. You can also shrink it. Summarize old turns once the conversation gets long, and drop tool results the model has already used. A 5,000-line log from turn 3 doesn't need to be there at turn 15.

## Send less context

Retrieval systems often send ten documents when two hold the answer. Test it: take real questions, cut the number of documents, and see when the answers get worse. Do the same with tool definitions, since every tool you attach is billed as input on every call.

Clean the data too. Strip HTML and remove JSON fields the model never needs.

## Ask for shorter answers

Output is the expensive side, so ask for the length you want. "Answer in two sentences" works. If a program reads the answer, ask for only the fields it uses.

Reasoning models also bill their thinking as output, even when you don't see it. Many have an effort setting. Use a low setting for classification and extraction, and test before you raise it.

A maximum token limit is a safety net. It cuts the answer off mid-sentence, so it won't make the model write concisely.

## Match the model and the timing to the job

Tagging a support ticket doesn't need the largest model. Build a small set of real examples with known good answers, run it on a cheaper model, and move the task if the quality holds.

If nobody is waiting for the result, use a batch API. Anthropic's costs 50% less for input and output. Nightly reports and backfills fit well.

## Put limits on agents

An agent calls the model in a loop, and each step resends what came before. A stuck agent keeps spending until something stops it. Set a maximum number of steps and a token budget per run, and alert when a feature's daily spend jumps.

## Count cost per finished task

A cheap request that fails and runs three times isn't cheap. Divide total spend by tasks completed correctly, and use that number to judge every change above. If a shorter prompt saves 20% per request but doubles the retries, put the longer prompt back.
