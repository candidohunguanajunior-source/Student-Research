"use strict";

const form = document.getElementById("research-form");
const questionInput = document.getElementById("question");
const researchButton = document.getElementById("research-button");
const statusText = document.getElementById("status");
const resultsSection = document.getElementById("results");
const summaryBox = document.getElementById("summary");
const sourceList = document.getElementById("sources");
const saveButton = document.getElementById("save-button");

// Text of the latest report for the Save button.
let reportText = "";

//Empties summary, sources list and report. Hides results
function clearResults() {
    resultsSection.hidden = true;
    summaryBox.textContent = "";
    sourceList.replaceChildren();
    saveButton.disabled = true;
    reportText = "";
}

//Adds one numbered link per source and skips unsafe addresses.
function showSources(sources) {
    for (const source of sources) {
        let url;
        try {
            url = new URL(source.url);
        } catch {
            continue;
        }

        if (!["http:", "https:"].includes(url.protocol)) continue;

        const item = document.createElement("li");
        item.value = source.number;

        // Link text is set as plain text
        const link = document.createElement("a");
        link.href = url.href;
        link.textContent = source.title;

        // Opens in a new tab, removes handles and prevent referrals
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        item.appendChild(link);
        sourceList.appendChild(item);
    }
}

//Builds the plain-text report with the question, summary and sources.
function buildReport(question, data) {
    const lines = data.sources.map(
        (source) => `[${source.number}] ${source.title}: ${source.url}`
    );
    return `Question:\n${question}\n\nSummary:\n${data.summary}\n\nSources:\n${lines.join("\n")}\n`;
}


// Main action: checks the question, asks the backend, shows the result or an error
async function handleSubmit(event) {
    // Stops the browser from reloading the page.
    event.preventDefault();

    // Stops if question length smaller than 3
    const question = questionInput.value.trim();
    if (question.length < 3) {
        statusText.textContent = "Enter at least 3 characters.";
        return;
    }

    // The button is turned  off while waiting  so it cannot be clicked twice.
    researchButton.disabled = true;
    clearResults();
    statusText.textContent = "Searching and summarizing...";

    try {
        // Sends the question to the backend as JSON.
        const response = await fetch("/research", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question }),
            // Stops waiting after 60 seconds .
            signal: AbortSignal.timeout(60000),
        });
        const data = await response.json();

        // Server reported a problem: jump to the catch block 
        if (!response.ok) {
            throw new Error(
                typeof data.detail === "string"
                    ? data.detail
                    : "Check your question and try again."
            );
        }

        //fills the result card with answer, links and then shows it.
        summaryBox.textContent = data.summary;
        showSources(data.sources);
        reportText = buildReport(question, data);
        resultsSection.hidden = false;
        saveButton.disabled = false;
        statusText.textContent = "Done. Check the sources yourself.";
    } catch (error) {
        if (error.name === "TimeoutError") {
            // The request waited longer than 90 seconds, so the browser stopped it.
            statusText.textContent = "This is taking too long. Please try again in a minute.";
        } else if (error instanceof TypeError) {
            // The server did not answer at all, usually because it is switched off.
            statusText.textContent = "Could not reach the server. Is it running?";
        } else {
            // The server answered with an error message.
            statusText.textContent = error.message || "Something went wrong. Try again.";
        }
    } finally {
        // The button is always turned back on, whether it worked or failed.
        researchButton.disabled = false;
    }
}

// Downloads the report as research-result.txt through the browser.
function saveReport() {
    // Small file held in the browser's memory, with a temporary address.
    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    // Hidden link that is clicked by code to start the download.
    const link = document.createElement("a");
    link.href = url;
    link.download = "research-result.txt";
    link.click();
    // Frees the temporary address after one second.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Research form runs the handleSubmit when the form is submitted.
form.addEventListener("submit", handleSubmit);
// Save button runs saveReport when it is clicked.
saveButton.addEventListener("click", saveReport);