import math
import statistics
import time

from research import search_web, summarize_results

# Harmless questions, so every run searches something different
QUESTIONS = [
    "How do solar panels work?",
    "What is photosynthesis?",
    "How does a vaccine work?",
    "What causes earthquakes?",
    "How do airplanes fly?",
]


# Run one question and return the search seconds and the Gemini seconds
def time_one(question):
    # Time the Tavily search
    start = time.time()
    results = search_web(question)
    search_seconds = time.time() - start

    # Stop if nothing was found, because Gemini would not get a real prompt
    if not results:
        raise ValueError("no sources")

    # Number the sources the same way research.py does
    for number, result in enumerate(results, start=1):
        result["number"] = number

    # Time the Gemini summary
    start = time.time()
    summarize_results(question, results)
    gemini_seconds = time.time() - start
    return search_seconds, gemini_seconds


# Print min, median and slowest time for one list of times
def show(label, times):
    print(f"{label}: fastest {min(times):.1f}s, "
          f"median {statistics.median(times):.1f}s, slowest {max(times):.1f}s")


# Run all questions, then print the times and suggested timeout values
def main():
    search_times = []
    gemini_times = []
    for question in QUESTIONS:
        try:
            search_seconds, gemini_seconds = time_one(question)
        except Exception as error:
            # Show only the kind of error, never the full message
            print(f"{question} -> failed: {type(error).__name__}")
            continue
        print(
            f"{question} -> search {search_seconds:.1f}s, gemini {gemini_seconds:.1f}s")
        search_times.append(search_seconds)
        gemini_times.append(gemini_seconds)
        # Pause between runs to stay under the free-tier request limit
        time.sleep(5)

    if not gemini_times:
        print("No run finished, so there is nothing to measure.")
        return
    if len(gemini_times) < 3:
        print("Fewer than 3 runs finished, so the numbers below are not reliable.")

    print()
    show("Tavily search", search_times)
    show("Gemini summary", gemini_times)

    # Rule of thumb: 3 times the slowest normal time, rounded up, with a minimum
    tavily_timeout = max(5, math.ceil(3 * max(search_times)))
    gemini_timeout = max(10, math.ceil(3 * max(gemini_times)))
    # Worst case on the server: Tavily once, Gemini twice, plus a short pause
    server_worst = tavily_timeout + 2 * gemini_timeout + 2
    # The browser waits a little longer, so Python reports its own error first
    browser_timeout = server_worst + 10

    print()
    print("Suggested values:")
    print(f"  research.py, Tavily:   timeout={tavily_timeout}")
    print(f"  research.py, Gemini:   timeout={gemini_timeout * 1000}")
    print(
        f"  script.js, browser:    AbortSignal.timeout({browser_timeout * 1000})")
    print(f"  worst case wait on the server: about {server_worst} seconds")


# Runs only when this file is started directly
if __name__ == "__main__":
    main()
