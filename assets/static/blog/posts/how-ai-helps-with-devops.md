# How AI helps with DevOps work

AI is most useful in DevOps for the work around a change: the first draft, the error log, the pull request description. I use Claude and Cursor in my own work. Whatever they write needs a human review before it reaches an environment.

Here is where I think it helps, and where I'd keep it away.

## Reading failed pipelines

A failed CI job can print thousands of lines, and the real error is often far above the last one. Paste the log into an assistant and ask for the first error, the likely cause and the file to check.

You can automate this. Add a step that runs only when the job fails, sends the last few hundred lines to a model and posts the answer on the pull request. Remove secrets from the log first. CI systems mask the ones they know about, but a token printed by a script in another format gets through.

## Drafting infrastructure code

Terraform modules, Helm values and GitHub Actions workflows follow patterns, and models know those patterns well. The first draft gets better when you give it an existing module from your own repository and tell it to match the variable names, tags and layout.

Check these things in the draft:

- provider and module versions, since models suggest old ones
- arguments that don't exist, which `terraform validate` will catch
- IAM policies with `*` in the action or resource
- defaults that make something public

## Explaining a Terraform plan

A plan with 80 changes is hard to review. Ask a model to list every resource that will be destroyed or replaced, and why. Then confirm each one in the plan yourself, because the summary can miss a line.

One warning: `terraform show -json` prints sensitive values in plain text. Filter that output before you send it anywhere.

## Reviewing pull requests

An AI reviewer is good at repetitive checks such as a missing resource limit, a container running as root or a workflow that uses an unpinned action. It doesn't know that a certain database can't restart during business hours. A person still has to approve the change.

If a rule must always hold, write it as a policy check. A tool like Open Policy Agent gives the same answer every time, and a model might not.

## Writing scripts and docs

Small Bash and Python scripts are a good fit. They're quick to describe and quick to test. Ask for a dry-run flag and read the script before you run it.

It also helps with migration notes and READMEs. Give it the merged pull request and ask what someone would need to know to run the change again.

## What I'd keep it away from

I wouldn't give an AI agent credentials that can apply changes to production. Let it open a pull request. Your pipeline already has reviews, checks and a history, and an agent should go through the same path as everyone else.

I'd also avoid pasting customer data, state files or secrets into any tool your company hasn't approved. Terraform state can hold passwords in plain text.

## Where to start

Pick the failed pipeline summary. It only reads data, a wrong answer costs a minute, and your team will know within a week if it helps. Measure how long a broken build stays broken before and after you add it.
