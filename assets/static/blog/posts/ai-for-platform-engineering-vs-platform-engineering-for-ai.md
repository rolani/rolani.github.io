# AI for platform engineering vs platform engineering for AI

AI for platform engineering means your platform team uses AI to do its own work faster. Platform engineering for AI means your platform team builds what other teams need to ship AI products. The names are easy to mix up, and the two need different budgets, skills and success measures.

I've worked on both sides. I use Claude and Cursor in my daily work, and I run the infrastructure for an LLM application.

| | AI for platform engineering | Platform engineering for AI |
|---|---|---|
| Who benefits | The platform team, and developers who ask it for help | Teams that build AI features or train models |
| Example | An assistant that answers "why did my deploy fail?" | A shared gateway for LLM calls with limits per team |
| Main risk | A wrong answer or an unsafe change | Runaway cost, provider limits, idle GPUs |
| How to measure it | Time to resolve a ticket, time to ship a change | Cost per request, time to launch a new AI feature |

## AI for platform engineering

The platform stays the same, and AI becomes another way to use it. Some examples:

- A developer describes a service, and the assistant fills in your existing template and opens a pull request.
- A bot answers questions from your docs and links to the page it used.
- An assistant explains why a deployment failed, using events and logs from that namespace.

This works when the platform already has good templates, docs and APIs. If creating a service takes a ticket and four manual steps, an assistant can't fix that. It can only explain the four steps.

Permissions need care. An assistant that acts for a developer should have that developer's access and nothing more.

## Platform engineering for AI

Here the workload changes, and some habits from web services stop working.

### LLM applications

An app that calls a model provider has a dependency with its own rate limits and a bill that grows with every request. A platform team can handle these once for everyone:

- API keys stored in a secrets manager, with separate keys per team and environment
- rate limits per team, so one batch job can't block a customer feature
- token usage and cost for each team on a dashboard
- a plan for when the provider is slow or down

Autoscaling needs another look too. A service that calls a model spends most of its time waiting on the network, so its CPU stays low while requests pile up. Scaling on requests in progress fits better than scaling on CPU.

The rest is familiar. I moved an LLM application to Kubernetes with no downtime by running the old and new copies side by side and shifting traffic a little at a time. That method works for any stateless service.

### Training and GPU workloads

GPUs are expensive, and Kubernetes gives them out as whole devices by default. A job that uses 20% of a GPU still holds all of it. The platform has to handle queues, sharing and node pools that scale down to zero when nothing is running.

Training jobs can also run for hours. They need checkpoints so that a lost node doesn't mean starting again.

I built a distributed training platform with Python and Dask on GPUs, and it cut training time by more than 80%. Dask split the work across several GPU workers.

## Where the two meet

An AI agent that runs on your platform belongs to both sides. It needs an identity, permissions, a budget and logs, like any other workload. If it also manages infrastructure, it is a user of your platform as well.

Build one set of controls for both. The gateway that tracks token spend for product teams can track your internal assistant too.

## Which one to do first

Ask who is waiting. If product teams are already calling model APIs with keys in environment files, start with platform engineering for AI, because cost and security problems are building up now.

If nobody is shipping AI features yet, start with AI for platform engineering. Pick one question your team answers every week and have an assistant answer it from your docs. You'll learn how these systems behave while the stakes are low, and you'll need that when the first product team asks for a GPU.
