# 🤖 AI Agent CLI (Powered by Gemini)

Hey there! 👋 Welcome to this little project. 

What you're looking at is a conversational, terminal-based AI agent that doesn't just chat with you, but can actually **do things**. Instead of just returning text, this agent runs in a continuous loop and uses tools to accomplish tasks on your behalf.

It's powered by Google's **Gemini 2.5 Flash** model and uses a structured reasoning loop to think through problems before taking action.

## 🛠️ What can it do?

Right now, the agent has been equipped with a few handy tools. When you ask it to do something, it can:

- 🌤️ **Check the Weather**: Ask it about the weather in any city, and it will fetch the live weather data for you.
- 🐙 **Fetch GitHub Profiles**: Give it a GitHub username, and it'll pull up their public details (repos, blog, etc.).
- 💻 **Execute Windows Commands**: It can run terminal commands right on your machine! Need it to list directories, check your system info, or install a package? Just ask.
- 📝 **Write to Files**: It can generate content (like HTML, CSS, or JS files) and save them directly to your hard drive. This is super useful for having the AI write code and create projects for you!

## 🧠 How does it work?

Under the hood, the agent follows a strict cognitive loop. It never just blurts out an answer. Instead, it goes through these steps:

1. **START** - It receives your instruction and starts processing.
2. **THINK** - It breaks down the problem into smaller steps.
3. **TOOL** - If it needs external information or needs to take an action, it calls one of its tools.
4. **OBSERVE** - It looks at the result of the tool it just used.
5. **OUTPUT** - Once it has everything it needs, it finally gives you the result!

This makes the agent much smarter and more reliable than a standard chatbot, because it double-checks its work and interacts with the real world.

## 🚀 How to run it

Getting started is pretty easy. You just need Node.js installed.

1. **Clone the repo** and open the folder in your terminal.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up your API Key**:
   Create a `.env` file in the root directory and add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
4. **Run the agent**:
   ```bash
   node index.js
   ```

Once it's running, you'll see a prompt asking for your instruction. Just tell it what you want it to do—like "Get the weather in Tokyo" or "Create a simple HTML page with a blue background"—and watch it go to work!
