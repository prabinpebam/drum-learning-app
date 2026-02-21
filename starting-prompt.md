**IMPORTANT: ORIGINAL HUMAN CREATED PROMT, DO NOT EDIT**

# Drum learning app
- I want a drum learning app.
- I'm a beginner
- I need lesson plan that I can get on request. I want to interact with a LLM to discuss this.
- I want curated videos to inspire and learn
- I want a practice feature that clearly shows me the different practice I can do with details about how to practice
  - Exhaustive list of rudiments practice + practice with songs from youtube
    - There are a lot of songs in youtube with no drum track that I can use for practice.
    - I want to maintain my list of such music myself here in this app.
  - I want visualization and monitoring of how I'm doing with my practice
  - Monitoring can be both video and sound based.
- I've an electric drum "Roland TD17"
  - I can plug in midi
  - I want live monitoring and accuracy monitoring as I practice.
- I like the "Fruity Loops" UI and aesthetics. Make it modern and easy to use.



---------

# App building guideline
## Strictly follow the steps below
0. Create dedicated "documentation" folder to capture all documentations. Use scalable folder and file structure for all subsequent documentations.
1. Detailed research to collect and document the topic of this app.
  - Find out any best practice and industry standards if applicable for experience and tech both.
  - Find out and benchmark and app that is similar to the requested app for experience and tech both.
  - Find any detail that will help designing the experience and tech architecture of this app.
  - Keep all the raw research findings in a folder called "research-raw" and organize it properly.
2. Define details design system, tokens, variables and components
3. Support dark and light theme
4. Spec user flows and task flows in detail
5. Spec detailed layout Design, UI design, componenet design and Micro interactions.
6. Review the spec created so far, critique it, find out gaps, risks, dependencies etc and create a 1st revision doc with recommended improvements to address the issues in the spec.
7. Update all the existing specs as per recommendation from revision 1. DO NOT create a single updated spec file. You are meant to improve the already created spec docs.
8. Create a detailed imlementation plan with the updated spec.
    - It should have Gates and pass criteria
    - It should have feature implementation status tracker
    - Explicitly call out implementation principles in the plan.
9. Critique the implementation plan and improve it with recommendation.
10. Implement the app strictly as per the plan.
11. Create a proper readme file.

## Tech requirements and principles
- track using git, set up git ignore properly.
- Need electron app
- Use strict TDD with both vitest and e2e playwringt behavioral test
    - for e2e no mocking of DOM and no mock test.
    - test on actual app by launching it and simulating user behavior in the UI
    - for playwright e2e tests prevent test that mocks outcome of previous steps which will fail when we actually use the app in real.
- Strict adherance to Design system, tokens, variables and global reusable componenets. NEVER ever hardcode local style.
- Use fontawesome for icons.
- Use svg illustration and animations where appropriate and required



----------------------------------

# For LLM API need use the following detail.

If the app needs LLM integration for certain features, use the following detail.
LLM API details should be given as an option that users can configure in the apps setting page of the app. It should be saved using local save.

## Run a multi-turn conversation
This sample demonstrates a multi-turn conversation with the chat completion API. When using the model for a chat application, you'll need to manage the history of that conversation and send the latest messages to the model.

```js
import { AzureOpenAI } from "openai";

const endpoint = "https://ai-project-deployments-resource.cognitiveservices.azure.com/";
const modelName = "gpt-5.2-chat";
const deployment = "gpt-5.2-chat";

export async function main() {

  const apiKey = "<your-api-key>";
  const apiVersion = "2024-04-01-preview";
  const options = { endpoint, apiKey, deployment, apiVersion }

  const client = new AzureOpenAI(options);

  const response = await client.chat.completions.create({
    messages: [
      { role:"system", content: "You are a helpful assistant." },
      { role:"user", content: "I am going to Paris, what should I see?" }
    ],
    max_completion_tokens : 16384,
      model: modelName
  });

  if (response?.error !== undefined && response.status !== "200") {
    throw response.error;
  }

  for (const choice of response.choices) {
    console.log(choice.message.content);
  }
}

main().catch((err) => {
  console.error("The sample encountered an error:", err);
});
```

## Stream the output
For a better user experience, you will want to stream the response of the model so that the first token shows up early and you avoid waiting for long responses.

```js
import { AzureOpenAI } from "openai";

const endpoint = "https://ai-project-deployments-resource.cognitiveservices.azure.com/";
const modelName = "gpt-5.2-chat";
const deployment = "gpt-5.2-chat";

export async function main() {

  const apiKey = "<your-api-key>";
  const apiVersion = "2024-04-01-preview";
  const options = { endpoint, apiKey, deployment, apiVersion }

  const client = new AzureOpenAI(options);

  const response = await client.chat.completions.create({
    messages: [
      { role:"system", content: "You are a helpful assistant." },
      { role:"user", content: "I am going to Paris, what should I see?" }
    ],
    stream: true,
    max_completion_tokens : 16384,
      model: modelName
  });

  for await (const part of response) {
    process.stdout.write(part.choices[0]?.delta?.content || '');
  }
  process.stdout.write('\n');
}

main().catch((err) => {
  console.error("The sample encountered an error:", err);
});
```

------------------------

# YouTube Integration Guide for Agents

## Approach: YouTube IFrame Player API + YouTube Data API v3

### Embedding Videos
- Use the **YouTube IFrame Player API** to embed and control playback within the Electron app.
- Embed via `<iframe>` with URLs like `https://www.youtube.com/embed/{VIDEO_ID}`.
- The IFrame API provides JS controls for play, pause, seek, volume, and playback events — useful for learning features (e.g., loop a section).
- In Electron, ensure the `<webview>` tag or `<iframe>` has appropriate `webPreferences` and CSP settings to allow YouTube embeds.

### Curating & Fetching Video Metadata
- Use the **YouTube Data API v3** to search, list, and organize videos by topic, channel, difficulty, etc.
  - Key endpoints: `search.list`, `videos.list`, `playlists.list`, `playlistItems.list`.
  - Requires a **Google API Key** (free tier: 10,000 quota units/day). Store this in app settings alongside the LLM API config using local save.
- Curated playlists can be stored locally as JSON (video ID, title, thumbnail URL, topic tags, difficulty level) so the app doesn't need to call the API on every load.

### Key Constraints
- **No downloading**: YouTube ToS prohibit downloading or playing videos outside an official embed. Always use the IFrame embed method.
- **API Quota**: Cache API responses aggressively. Pre-curate video lists and only call the API for refreshes or user searches.
- **Electron-specific**: Set `webSecurity` appropriately and allowlist `https://www.youtube.com` in CSP for iframe embeds to render.

### npm Packages
- `openai` — already in use for LLM.
- No special YouTube SDK needed; use `fetch`/`axios` for Data API v3 REST calls and native `<iframe>` for embedding.

### Summary
| Need | Solution |
|---|---|
| Embed & play videos | YouTube IFrame Player API (`<iframe>`) |
| Search/browse by topic | YouTube Data API v3 `search.list` |
| Fetch video details | YouTube Data API v3 `videos.list` |
| Curated playlists | Local JSON + API v3 `playlistItems.list` |
| Auth | Google API Key (configured in app settings) |



-------------

