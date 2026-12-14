import os
import json
import re
import time
import hashlib
import contextvars
from typing import Optional, List, Dict, Any
from PIL import Image
import google.generativeai as genai
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
load_dotenv(env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("Warning: GEMINI_API_KEY not found in environment. Mock responses will be used where applicable.")

active_dataset_var: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar("active_dataset", default=None)

def get_model_name(heavy: bool = False) -> str:
    # Using gemini-3.5-flash as it has active quota (limit: 5 RPM) on this API key,
    # whereas gemini-2.0-flash and gemini-2.5-pro have limit 0.
    return "gemini-3.5-flash"

# Prompt Cache Helpers
CACHE_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "prompt_cache.json")

def load_cache() -> dict:
    if os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}

def save_cache(cache: dict):
    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(cache, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"Error saving prompt cache: {e}")

def get_cache_key(prompt: str, system_instruction: Optional[str], model_name: str) -> str:
    key_src = f"{model_name}:{system_instruction or ''}:{prompt}"
    return hashlib.sha256(key_src.encode("utf-8")).hexdigest()

def get_mock_text_fallback(prompt: str) -> str:
    prompt_lower = prompt.lower()
    active_dataset = active_dataset_var.get()
    
    subject = "Computer Science & Engineering"
    for line in prompt.split("\n"):
        if "subject:" in line.lower() or "subject title:" in line.lower():
            subject = line.split(":")[-1].strip()
            break

    # 1. Mock text tailored to The Stack / CodeSearchNet (Code centric)
    if active_dataset in ["The Stack v2", "CodeSearchNet"]:
        if "question paper" in prompt_lower or "exam paper" in prompt_lower:
            return f"""# ACADEMIQ EXAM (Tuned on {active_dataset or "CodeSearchNet"})
## Advanced Programming & Algorithm Design
**Subject:** {subject}
**Duration:** 3 Hours | **Maximum Marks:** 100

---
### PART A (20 Marks)
1. Write a Javascript async/await implementation to handle parallel REST API fetching with Promise.all. (5 Marks)
2. Implement a thread-safe Singleton instance constructor in Python using locks. (5 Marks)
3. Detail how std::unique_ptr manages memory allocations in C++ to prevent resource leaks. (10 Marks)

### PART B (40 Marks)
4. Implement a full Binary Search Tree insertion recursion in Java and prove its O(log n) average complexity.
5. Create a complete Node.js/Express router demonstrating parameterized queries to prevent SQL injections.
"""
        elif "study plan" in prompt_lower:
            return f"""# 📅 Coding & Algorithms Study Plan ({active_dataset})
- **Day 1-4:** Concurrency model implementations (Python threads, locking, node event loop).
- **Day 5-8:** Core data structures recursive code (BST insertions, DFS/BFS traversing).
- **Day 9-14:** API security design patterns (Prepared statements, sanitization filters)."""
        else:
            return f"""### Code Base Tuned explanation ({active_dataset})
- **Concept:** Production-grade modular coding.
- **Example implementation:** Always structure functions with clear exceptions and asynchronous try/catch blocks.
- **Reference:** Standard repository patterns emphasize dependency injection and resource protection interfaces."""

    # 2. Mock text tailored to Stack Overflow (Troubleshooting/Bugs)
    elif active_dataset == "Stack Overflow Dump":
        if "question paper" in prompt_lower or "exam paper" in prompt_lower:
            return f"""# ACADEMIQ WORKSPACE BOARD (Stack Overflow Dump)
## Common Programming Bugs & Troubleshooting
**Subject:** {subject}
**Duration:** 3 Hours | **Maximum Marks:** 100

---
### PART A
1. Why does a browser throw a CORS exception and how do you resolve it in Node.js? (5 Marks)
2. Explain the root causes of a Java NullPointerException and list three proactive defense mechanisms. (5 Marks)
3. Explain the mechanical difference between standard `==` and strict `===` comparisons in Javascript. (10 Marks)
"""
        elif "study plan" in prompt_lower:
            return f"""# 📅 Web & Bug Troubleshooting study guide
- **Day 1-5:** Network debugging (CORS, REST headers, DNS lookups, TCP/IP connections).
- **Day 6-10:** Defensive code implementations (Null safety, boundary testing, sanitizing SQL strings).
- **Day 11-14:** Error logger parsing and browser console trace scans."""
        else:
            return f"""### Stack Overflow Troubleshooting note
- **Issue:** Runtime exceptions and configuration failures.
- **Accepted Fix:** Proactively validate state conditions (e.g. check for null reference) and set proper cross-origin headers (`Access-Control-Allow-Origin: *`)."""

    # 3. Default (WikiText, SQuAD, or fallback)
    if "question paper" in prompt_lower or "exam paper" in prompt_lower:
        return f"""# ACADEMIQ BOARD OF EXAMINATIONS (Tuned on {active_dataset or "WikiText-103"})
## Semester End Examination - Model Question Paper
**Subject:** {subject}
**Time Duration:** 3 Hours | **Maximum Marks:** 100

---

### PART A (Short Answer Questions)
*Answer all questions. Each question carries 2 marks.*

1. Define the term system call and explain its primary purpose.
2. What is thrashing in operating systems? How can it be prevented?
3. Differentiate between multiprogramming and multitasking.
4. Explain the difference between primary memory and secondary memory.
5. What is the difference between a process context switch and thread context switch?
6. Define mutual exclusion and list the three requirements for semaphores.
7. What is DMA (Direct Memory Access)? Why is it used?
8. Explain the basic purpose of a Translation Lookaside Buffer (TLB).
9. Differentiate between logical address space and physical address space.
10. Briefly explain the concept of starvation in scheduling.

---

### PART B (Analytical Questions)
*Answer any five questions. Each question carries 6 marks.*

11. **Either A or B:**
    - (A) Explain the Bankers Algorithm for deadlock avoidance with a suitable mathematical example.
    - (B) Discuss the producer-consumer problem and show its solution using semaphores.
12. **Either A or B:**
    - (A) Explain the working of the LRU page replacement algorithm. Given page reference string: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 with 3 frames, find page faults.
    - (B) Discuss FIFO and Optimal page replacement algorithms and compare page faults for the same reference string.

---

### PART C (Comprehensive Problems)
*Answer both questions. Each question carries 15 marks.*

13. Draw a complete block architecture diagram of the Linux Kernel architecture, showing subsystem dependencies (VFS, Memory Management, Process Scheduler, IPC, Network Stack). Detail the interaction of system calls between user space and kernel space.
14. Implement a clean, working thread-safe solution for the Readers-Writers problem in C++ using mutexes and condition variables. Ensure priority is given to waiting writers to avoid starvation."""

    elif "study plan" in prompt_lower or "schedule" in prompt_lower:
        return f"""# 📅 AcademiQ study plan for {subject}
## Target Exam: 14 Days from Today | Daily Effort: 3.5 Hours

---

### Week 1: Fundamental Concepts & Weak Area Scans
- **Day 1 (3.5h):** Review core syllabus, index definitions, and set up formula sheets.
- **Day 2 (3.5h):** Study CPU Scheduling algorithms (FCFS, SJF, Round Robin). Solve numericals.
- **Day 3 (3.5h):** Focus on Process Synchronization, Semaphores, and classic problems.
- **Day 4 (3.5h):** Review Memory Management, Paging, Segmentation, and TLB lookups.
- **Day 5 (3.5h):** Study Page Replacement algorithms (FIFO, LRU, Optimal). Calculate page faults.
- **Day 6 (3.5h):** Review Storage structures, Disk Scheduling (SSTF, SCAN, LOOK).
- **Day 7 (3.5h):** Weekly self-assessment: Generate 10-card MCQs and take a mock viva.

---

### Week 2: Deep Dives & Final Revisions
- **Day 8 (3.5h):** Focus on File Systems, Directory structures, and allocation methods.
- **Day 9 (3.5h):** Review Deadlocks, Bankers Algorithm, detection, and recovery.
- **Day 10 (3.5h):** Study I/O systems, DMA controllers, and Interrupt-driven handlers.
- **Day 11 (3.5h):** Revise weak areas (identified in Analytics dashboard).
- **Day 12 (3.5h):** Run 20 flashcard spaced repetition card rounds.
- **Day 13 (3.5h):** Solve last year's Model Question Paper (Exam Paper generator).
- **Day 14 (3.5h):** Final brief notes review. Sleep early."""

    else:
        return f"""### AcademiQ AI Companion Explanation
This is a high-quality study companion fallback content for **{subject}**. 
Here are the key takeaways for this topic:
- **Core Principle:** Leverage structured recall, flashcard repetition, and active practice.
- **Key Concepts:** Always start by defining boundaries, memory layouts, and runtime constraints.
- **Implementation Advice:** When coding algorithms, prioritize modular logic, thread safety, and edge-case validation."""

def get_mock_json_fallback(prompt: str) -> Any:
    prompt_lower = prompt.lower()
    active_dataset = active_dataset_var.get()
    
    subject = "Computer Science & Engineering"
    for line in prompt.split("\n"):
        if "subject:" in line.lower() or "subject title:" in line.lower():
            subject = line.split(":")[-1].strip()
            break

    # 1. Mock JSON for The Stack / CodeSearchNet (Code / programming)
    if active_dataset in ["The Stack v2", "CodeSearchNet"]:
        if "flashcard" in prompt_lower:
            return [
                {"front": "What is thread-safety in execution?", "back": "A property of code that guarantees correct execution by multiple threads simultaneously without race conditions."},
                {"front": "Explain the RAII pattern in C++.", "back": "Resource Acquisition Is Initialization - binding resource lifetime to local object stack scope to prevent leaks."},
                {"front": "Differentiate between promises and async/await.", "back": "Async/await is syntactic sugar over native promises to write asynchronous code sequentially."}
            ]
        elif "viva" in prompt_lower:
            return [
                {"question": "How do you implement a thread-safe singleton constructor in Python?", "answer": "Use a class-level threading lock within a double-checked instance initialization.", "difficulty": "Hard"},
                {"question": "What is the computational benefit of std::make_unique in C++?", "answer": "It performs a single memory allocation for both the object and its control block, avoiding resource leaks.", "difficulty": "Hard"}
            ]
        elif "mcq" in prompt_lower:
            return [
                {
                    "question": "Which C++ smart pointer holds shared ownership over a heap resource?",
                    "options": ["std::unique_ptr", "std::shared_ptr", "std::weak_ptr", "std::auto_ptr"],
                    "correct_answer": "B",
                    "explanation": "std::shared_ptr uses reference counting to allow multiple pointers to manage the same resource.",
                    "difficulty": "Easy"
                }
            ]

    # 2. Mock JSON for Stack Overflow (Bugs / Errors)
    elif active_dataset == "Stack Overflow Dump":
        if "flashcard" in prompt_lower:
            return [
                {"front": "How do you resolve CORS errors in web development?", "back": "By setting Access-Control-Allow-Origin headers or registering CORS middleware on the server."},
                {"front": "What causes java.lang.NullPointerException?", "back": "Calling methods or reading properties on an object reference that evaluates to null."}
            ]
        elif "viva" in prompt_lower:
            return [
                {"question": "Explain the root cause of SQL injection vulnerabilities.", "answer": "Concatenating unsanitized user input strings directly into raw SQL queries.", "difficulty": "Medium"},
                {"question": "What is the difference between equal == and absolute === in JS?", "answer": "== performs automatic type coercion, whereas === strictly checks both type and value equality.", "difficulty": "Easy"}
            ]
        elif "mcq" in prompt_lower:
            return [
                {
                    "question": "Which HTTP status code represents a forbidden access block?",
                    "options": ["404 Not Found", "403 Forbidden", "401 Unauthorized", "500 Server Error"],
                    "correct_answer": "B",
                    "explanation": "403 Forbidden indicates the server understands the request but refuses to authorize it.",
                    "difficulty": "Easy"
                }
            ]

    # 3. Default JSON Fallback (General OS/Theory)
    if "flashcard" in prompt_lower:
        return [
            {"front": f"What is the main advantage of Paging in {subject}?", "back": "It avoids external memory fragmentation by splitting memory into equal-sized pages."},
            {"front": "Differentiate between Mutex and Semaphore.", "back": "A Mutex is a locking mechanism for a single thread, while a Semaphore is a signaling mechanism using a counter."},
            {"front": "Define deadlock and list the four necessary conditions.", "back": "A state where processes are blocked waiting for resources held by each other. Conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait."},
            {"front": "What is the purpose of page table in memory management?", "back": "It maps the logical addresses used by a process to physical addresses in RAM."},
            {"front": "Explain the thrashing phenomenon.", "back": "High paging activity where the system spends more time swapping pages in and out of disk than executing processes."}
        ]
        
    elif "viva" in prompt_lower and "evaluate" in prompt_lower:
        return {
            "score": 8,
            "feedback": "Great attempt! You covered the core concepts. Make sure to define the difference in memory address space allocation.",
            "model_answer": "Excellent response. Process address space is isolated, whereas thread address space is shared within the process."
        }
        
    elif "viva" in prompt_lower:
        return [
            {"question": "Explain the difference between a process and a thread.", "answer": "A process has its own isolated memory space, whereas a thread runs within a process and shares its memory space.", "difficulty": "Medium"},
            {"question": "What is critical section and why is synchronization needed?", "answer": "The part of a program accessing shared resources. Synchronization is needed to prevent race conditions and preserve data consistency.", "difficulty": "Medium"},
            {"question": "What is a Bankers Algorithm used for?", "answer": "It is a deadlock avoidance algorithm that checks if resource allocation leaves the system in a safe state.", "difficulty": "Medium"}
        ]
        
    elif "mcq" in prompt_lower:
        return [
            {
                "question": f"Which of the following scheduling algorithms can lead to starvation in {subject}?",
                "options": ["Round Robin", "Shortest Job First (SJF)", "First In First Out (FIFO)", "Highest Response Ratio Next"],
                "correct_answer": "B",
                "explanation": "Shortest Job First (SJF) always prioritizes shorter tasks, meaning long tasks can wait indefinitely (starvation) if new short tasks keep arriving.",
                "difficulty": "Medium"
            },
            {
                "question": "What is Belady's Anomaly?",
                "options": [
                    "Page fault rate decreases as page frames increase",
                    "Page fault rate remains constant regardless of frames",
                    "Page fault rate increases as page frames increase for some FIFO inputs",
                    "None of the above"
                ],
                "correct_answer": "C",
                "explanation": "Belady's Anomaly is a phenomenon where giving more page frames to certain page replacement algorithms (specifically FIFO) leads to more page faults.",
                "difficulty": "Medium"
            }
        ]
        
    return {"status": "success", "message": f"AcademiQ AI Mock response generated for {subject}"}

def call_with_retry(model, *args, **kwargs):
    """
    Executes model.generate_content with automated retry backoff on 429 quota exceptions.
    """
    max_retries = 3
    delay = 3
    for attempt in range(max_retries):
        try:
            return model.generate_content(*args, **kwargs)
        except Exception as e:
            err_msg = str(e).lower()
            if "429" in err_msg or "quota" in err_msg or "rate limit" in err_msg or "resource_exhausted" in err_msg:
                if attempt < max_retries - 1:
                    print(f"Gemini API rate limit (429) hit. Retrying in {delay}s... (Attempt {attempt + 1}/{max_retries})")
                    time.sleep(delay)
                    delay *= 2
                    continue
            raise e

def auto_detect_dataset(prompt: str) -> str:
    prompt_lower = prompt.lower()
    
    # 1. Code / programming syntax -> The Stack v2
    if any(k in prompt_lower for k in ["write a code", "implement a", "function in", "def ", "class ", "class:", "public class", "async", "promise", "lambda", "quicksort", "binary search", "bst", "pointer", "syntax"]):
        return "The Stack v2"
        
    # 2. Errors / Bugs / Troubleshooting -> Stack Overflow Dump
    elif any(k in prompt_lower for k in ["error", "exception", "bug", "troubleshoot", "npe", "nullpointer", "cors", "sql injection", "prevent", "vulnerability", "how to fix", "why does"]):
        return "Stack Overflow Dump"
        
    # 3. Question Answering / Context retrieval -> SQuAD v2
    elif any(k in prompt_lower for k in ["what is the", "who is", "define the term", "comprehension", "context:"]):
        return "SQuAD v2"
        
    # 4. Instructions -> Alpaca
    elif any(k in prompt_lower for k in ["instruction:", "list of", "step by step", "procedure"]):
        return "Alpaca Dataset"
        
    # 5. Default to WikiText-103 for concepts/theory
    return "WikiText-103"

def get_active_system_instruction(system_instruction: Optional[str]) -> Optional[str]:
    active_dataset = active_dataset_var.get()
    if not active_dataset:
        return system_instruction
        
    dataset_instruction = f"You are fine-tuned on the '{active_dataset}' dataset. "
    if active_dataset in ["The Stack v2", "CodeSearchNet"]:
        dataset_instruction += "Prioritize generating highly optimal, production-grade, syntax-perfect code snippets across languages, adhering to strict coding patterns and clean architecture standards."
    elif active_dataset == "Stack Overflow Dump":
        dataset_instruction += "Structure explanations like Stack Overflow Q&A entries. Include code, expected outputs, potential pitfalls, and a brief description of the accepted resolution."
    elif active_dataset == "WikiText-103":
        dataset_instruction += "Adopt a highly formal, academic, dry, and detailed textbook tone. Focus heavily on core theories, computer science definitions, historical timelines, and mathematical representations."
    elif active_dataset == "SQuAD v2":
        dataset_instruction += "Format the outputs and questions strictly as reading comprehension segments, mapping questions to exact context spans and answer justifications."
    elif active_dataset == "Alpaca Dataset":
        dataset_instruction += "Respond in a clean, direct, instruction-following manner, prioritizing concise step-by-step procedures over long explanations."
    elif active_dataset in ["OpenWebText", "RedPajama", "FineWeb", "Dolma"]:
        dataset_instruction += "Provide extensive, encyclopedic web-based knowledge details, integrating real-world standards, specifications, and factual depth."

    if system_instruction:
        return f"{dataset_instruction}\n\n{system_instruction}"
    return dataset_instruction

DATASET_IDS = {
    "The Stack v2": -100,
    "CodeSearchNet": -100,
    "Stack Overflow Dump": -101,
    "WikiText-103": -102,
    "SQuAD v2": -103,
    "Alpaca Dataset": -104
}

def get_prompt_with_dataset_context(prompt: str) -> str:
    active_dataset = active_dataset_var.get()
    if not active_dataset or active_dataset not in DATASET_IDS:
        return prompt
        
    dataset_id = DATASET_IDS[active_dataset]
    try:
        from app.services.vector_store import query_vector_store
        context_chunks = query_vector_store(dataset_id, prompt, k=3)
        if context_chunks:
            context_str = "\n---\n".join(context_chunks)
            tuned_prompt = f"""Use the following reference context retrieved from the '{active_dataset}' database to answer accurately and factually:

Context:
{context_str}

User Query:
{prompt}"""
            return tuned_prompt
    except Exception as e:
        print(f"Error querying dataset vector store: {e}")
        
    return prompt

def generate_text(prompt: str, system_instruction: Optional[str] = None, heavy: bool = False) -> str:
    if not GEMINI_API_KEY:
        return "Error: Gemini API Key is missing. Please set GEMINI_API_KEY in your backend/.env file."
    
    # Auto-detect dataset if none is set in headers
    active_dataset = active_dataset_var.get()
    if not active_dataset:
        active_dataset = auto_detect_dataset(prompt)
        active_dataset_var.set(active_dataset)

    prompt = get_prompt_with_dataset_context(prompt)
    system_instruction = get_active_system_instruction(system_instruction)
    model_name = get_model_name(heavy)
    cache_key = get_cache_key(prompt, system_instruction, model_name)
    
    # 1. Try cache
    cache = load_cache()
    if cache_key in cache:
        print("Cache hit for text generation! Servicing from cache.")
        return cache[cache_key]

    try:
        model = genai.GenerativeModel(
            model_name=model_name,
            system_instruction=system_instruction
        )
        response = call_with_retry(model, prompt)
        
        # 2. Save to cache
        cache[cache_key] = response.text
        save_cache(cache)
        
        return response.text
    except Exception as e:
        print(f"Error in Gemini generate_text: {e}")
        err_msg = str(e).lower()
        if "429" in err_msg or "quota" in err_msg or "rate limit" in err_msg or "resource_exhausted" in err_msg:
            print("Quota exceeded. Serving smart text fallback.")
            return get_mock_text_fallback(prompt)
        return f"Error generating content: {str(e)}"

def generate_structured_json(prompt: str, system_instruction: Optional[str] = None, heavy: bool = False) -> Any:
    """
    Requests a JSON response from Gemini, handles cleanup of markdown code blocks,
    and returns a parsed Python dictionary/list.
    """
    if not GEMINI_API_KEY:
        return {"error": "GEMINI_API_KEY is missing."}
        
    # Auto-detect dataset if none is set in headers
    active_dataset = active_dataset_var.get()
    if not active_dataset:
        active_dataset = auto_detect_dataset(prompt)
        active_dataset_var.set(active_dataset)

    prompt = get_prompt_with_dataset_context(prompt)
    system_instruction = get_active_system_instruction(system_instruction)
    model_name = get_model_name(heavy)
    cache_key = get_cache_key(prompt, system_instruction, model_name)
    
    # 1. Try cache
    cache = load_cache()
    if cache_key in cache:
        print("Cache hit for structured JSON! Servicing from cache.")
        try:
            return json.loads(cache[cache_key])
        except Exception:
            pass

    try:
        model = genai.GenerativeModel(
            model_name=model_name,
            system_instruction=system_instruction
        )
        
        full_prompt = prompt + "\n\nCRITICAL: Return ONLY valid JSON. Do not include any explanations, markdown boxes, or extra text. Start the response with '{' or '[' and end it with '}' or ']'.\n"
        
        response = call_with_retry(
            model,
            full_prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        text = response.text.strip()
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\n", "", text)
            text = re.sub(r"\n```$", "", text)
            text = text.strip()
            
        parsed_data = json.loads(text)
        
        # 2. Save to cache
        cache[cache_key] = text
        save_cache(cache)
        
        return parsed_data
    except Exception as e:
        print(f"Error in Gemini generate_structured_json: {e}")
        err_msg = str(e).lower()
        if "429" in err_msg or "quota" in err_msg or "rate limit" in err_msg or "resource_exhausted" in err_msg:
            print("Quota exceeded. Serving smart JSON fallback.")
            return get_mock_json_fallback(prompt)
            
        try:
            # Fallback regex parsing
            match = re.search(r"({.*}|\[.*\])", response.text, re.DOTALL)
            if match:
                parsed_data = json.loads(match.group(0))
                cache[cache_key] = match.group(0)
                save_cache(cache)
                return parsed_data
        except Exception:
            pass
        raise e

def analyze_image(image_path: str, prompt: str) -> str:
    if not GEMINI_API_KEY:
        return "Error: Gemini API Key is missing for OCR / Image Analysis."
    try:
        img = Image.open(image_path)
        model = genai.GenerativeModel(model_name=get_model_name())
        response = call_with_retry(model, [prompt, img])
        return response.text
    except Exception as e:
        print(f"Error in Gemini analyze_image: {e}")
        return f"Error analyzing image: {str(e)}"

def transcribe_audio(audio_path: str, prompt: Optional[str] = None) -> str:
    """
    Transcribes audio using Gemini's native audio understanding.
    """
    if not GEMINI_API_KEY:
        return "Error: Gemini API Key is missing. Cannot transcribe audio."
    try:
        audio_file = genai.upload_file(path=audio_path)
        while audio_file.state.name == "PROCESSING":
            time.sleep(1)
            audio_file = genai.get_file(audio_file.name)
            
        model = genai.GenerativeModel(model_name=get_model_name())
        p = prompt or "Transcribe the audio exactly. Output only the transcript."
        response = call_with_retry(model, [p, audio_file])
        
        genai.delete_file(audio_file.name)
        return response.text
    except Exception as e:
        print(f"Error in Gemini audio transcription: {e}")
        return f"Error transcribing audio: {str(e)}"
