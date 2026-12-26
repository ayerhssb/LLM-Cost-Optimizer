# Retrospective — TokenTrim by Meterline

## 1. The hardest problem I ran into

The email flow was harder to debug than I expected because “save report” and “send email” are separate steps. At first, the browser showed a generic API error, which made it look like Supabase had failed. A later screenshot showed the report was actually saved and Resend was the failing part. I traced the route order, added server-side error logging, and added a retry that uses the saved report instead of creating another lead. I also tested that retry path so it wouldn’t silently duplicate a lead.

## 2. A decision I changed

I first had plain-English extraction using OpenAI. I didn’t want the app’s intake feature to require a paid OpenAI account, so I moved it to Groq’s free tier using `openai/gpt-oss-20b` through Groq’s API, removed the OpenAI SDK, and kept manual entry available when extraction can’t run. The model name was confusing at first: it says “openai,” but the request goes to Groq, not OpenAI.

## 3. How the extraction prompt changed

I stopped asking the model to fill in every field. If someone describes request volume but not token length, the extractor should return `null`, not invent token counts. The schema now represents missing values and flags a workload for review. One honest gap remains: the form currently turns some missing values into defaults, such as 1,000 input and 250 output tokens. I’d make those assumptions more visible and require confirmation before calculating.

## 4. How I used AI

I started with ChatGPT to understand the assignment, break it into deliverables, compare implementation options, and research model pricing and provider features. I used Antigravity to initialize the project, then worked in my code editor with GitHub Copilot throughout development to build and refine the app. I used the tools for scaffolding, route and form implementation, schemas, tests, documentation, and debugging. When an integration failed, I shared the specific error or screenshot and traced it through the code instead of accepting a guess. For pricing, I checked official provider documentation; for savings, I kept the calculations deterministic in TypeScript rather than asking AI to estimate them.

## 5. My self-rating

- **Problem-solving: 8/10.** I followed the failure through the route and added a regression test instead of stopping at a generic error message.
- **Technical execution: 8/10.** The app has a deterministic calculator, server-side validation, report sharing, and 20 passing tests; I still need more end-to-end coverage.
- **Product judgment: 7/10.** I kept the pricing assumptions visible, but some AI defaults still need explicit confirmation and the price-alert copy promises more than the app currently does.
- **Delivery discipline: 7/10.** I got the app deployed and CI checks in place, but I should have made time earlier for the screenshots, customer conversations, and final submission details.
