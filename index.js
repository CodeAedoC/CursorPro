import "dotenv/config";
import { exec } from "child_process";
import { GoogleGenerativeAI } from "@google/generative-ai";
import readline from "readline";
import axios from "axios";
import fs from "fs";

async function executeCommand(cmd = "") {
    return new Promise((res, rej) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                res(error.message);
            } else {
                res(stdout || "Command executed successfully with no output");
            }
        });
    });
}

async function getTheWeatherOfCity(cityname = "") {
    const url = `https://wttr.in/${cityname.toLowerCase()}?format=%C+%t`;
    try {
        const { data } = await axios.get(url, { responseType: "text" });
        return `The Weather of ${cityname} is ${data}`;
    } catch (e) {
        return `Error fetching weather: ${e.message}`;
    }
}

async function getGithubDetailsAboutUser(username = "") {
    const url = `https://api.github.com/users/${username}`;
    try {
        const { data } = await axios.get(url);
        return JSON.stringify({
            login: data.login,
            name: data.name,
            blog: data.blog,
            public_repos: data.public_repos
        });
    } catch (e) {
        return `Error fetching github details: ${e.message}`;
    }
}

async function write_file(args = "") {
    try {
        const data = JSON.parse(args);
        fs.writeFileSync(data.file, data.content, "utf8");
        return `Successfully wrote to ${data.file}`;
    } catch (e) {
        return `Error writing file: ${e.message}`;
    }
}

const tool_map = {
    getTheWeatherOfCity: getTheWeatherOfCity,
    getGithubDetailsAboutUser: getGithubDetailsAboutUser,
    executeCommand: executeCommand,
    write_file: write_file
};

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
        responseMimeType: "application/json",
    },
    systemInstruction: `You are an AI Assistant who works on START, THINK, TOOL, OBSERVE and OUTPUT format.
You will be responsible to break down the major problem into smaller problems.
You will be doing multiple thinking steps before providing any output.
You will be having access to some tools that you can use.
Tools:
1. getTheWeatherOfCity(cityname : string) : This tool fetches the live weather of the city.
2. getGithubDetailsAboutUser(username : string) : This tool gives the public github info about user.
3. executeCommand(cmd : string) : This tool executes windows command inside the machine of user.
4. write_file(args : string) : This tool writes content to a file. args must be a JSON string like {"file": "index.html", "content": "<html>...</html>"}
Rules:
1. You will always follow the JSON format
2. You will be doing one step at a time and wait for previous step to be completed
3. You will always do multiple thinking steps before producing any output.
4. After every TOOL step wait for the OBSERVE step.

Output format:
{ "step" : "START | THINK | TOOL | OBSERVE | OUTPUT" , "content" : "string" , "tool_name" : "string" , "tool_args" : "string" }`
});

async function main() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const messages = [];

    rl.question("Enter your instruction: ", async (instruction) => {
        messages.push({
            role: "user",
            parts: [{ text: instruction }]
        });

        await loopAgent(messages);
        rl.close();
    });
}

async function loopAgent(messages) {
    while (true) {
        let history = messages.slice(0, -1);
        let currentMessage = messages[messages.length - 1].parts[0].text;

        let chat;
        try {
            chat = model.startChat({ history: history });
        } catch (e) {
            console.error(e);
            break;
        }

        let result;
        try {
            result = await chat.sendMessage(currentMessage);
        } catch (e) {
            console.error(e);
            break;
        }

        let content = result.response.text();

        let parsedContent;
        try {
            const startIndex = content.indexOf('{');
            const endIndex = content.lastIndexOf('}');
            if (startIndex !== -1 && endIndex !== -1) {
                content = content.substring(startIndex, endIndex + 1);
            }
            parsedContent = JSON.parse(content);
        } catch (e) {
            messages.push({
                role: "model",
                parts: [{ text: content }]
            });
            messages.push({
                role: "user",
                parts: [{ text: JSON.stringify({ "step": "OBSERVE", "content": "Invalid JSON format. Please output strictly in JSON format as specified." }) }]
            });
            continue;
        }

        messages.push({
            role: "model",
            parts: [{ text: JSON.stringify(parsedContent) }]
        });

        if (parsedContent.step === "START") {
            console.log("STARTING STEP ....\n");
            console.log(parsedContent);
            messages.push({
                role: "user",
                parts: [{ text: JSON.stringify({ "step": "OBSERVE", "content": "Proceed to THINK or TOOL." }) }]
            });
        } else if (parsedContent.step === "THINK") {
            console.log("THINKING .....\n");
            console.log(parsedContent);
            messages.push({
                role: "user",
                parts: [{ text: JSON.stringify({ "step": "OBSERVE", "content": "Proceed to next step." }) }]
            });
        } else if (parsedContent.step === "TOOL") {
            console.log("TOOL calling ....\n");
            console.log(`calling ${parsedContent.tool_name} with args ${parsedContent.tool_args}`);

            if (!tool_map[parsedContent.tool_name]) {
                messages.push({
                    role: "user",
                    parts: [{ text: JSON.stringify({ "step": "OBSERVE", "content": "This tool is not available" }) }]
                });
            } else {
                const data = await tool_map[parsedContent.tool_name](parsedContent.tool_args);
                messages.push({
                    role: "user",
                    parts: [{ text: JSON.stringify({ "step": "OBSERVE", "content": String(data) }) }]
                });
            }
        } else if (parsedContent.step === "OUTPUT") {
            console.log("OUTPUT");
            console.log(parsedContent);
            break;
        }
    }
}

main();
