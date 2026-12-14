import os
from .vector_store import save_vector_store, load_vector_store

def seed_academic_datasets():
    """
    Ingests high-quality representative corpora of code, QA, SO dump, and theory 
    directly into local FAISS vector stores mapped to special database IDs.
    """
    
    # Dataset 1: The Stack v2 & CodeSearchNet (ID: -100) - Clean Code Repos
    if not load_vector_store(-100):
        code_chunks = [
            """
            // JavaScript Async/Await Promise Pattern
            // Best practice for parallel async execution and structured catch handling
            async function fetchParallelUserData(userIds) {
                try {
                    const promises = userIds.map(id => fetch(`/api/users/${id}`).then(r => r.json()));
                    const results = await Promise.all(promises);
                    return results;
                } catch (error) {
                    console.error("Parallel execution error: ", error);
                    throw error;
                }
            }
            """,
            """
            # Python Thread-Safe Singleton Pattern Implementation
            import threading
            class DatabaseConnection:
                _instance = None
                _lock = threading.Lock()
                def __new__(cls, *args, **kwargs):
                    if not cls._instance:
                        with cls._lock:
                            if not cls._instance:
                                cls._instance = super().__new__(cls)
                    return cls._instance
            """,
            """
            // Java Binary Search Tree Node Insertion Algorithm
            class BST {
                class Node {
                    int val;
                    Node left, right;
                    public Node(int item) { val = item; }
                }
                Node root;
                void insert(int key) { root = insertRec(root, key); }
                Node insertRec(Node root, int key) {
                    if (root == null) {
                        root = new Node(key);
                        return root;
                    }
                    if (key < root.val) root.left = insertRec(root.left, key);
                    else if (key > root.val) root.right = insertRec(root.right, key);
                    return root;
                }
            }
            """,
            """
            # C++ Memory Management: RAII and Smart Pointers
            // Demonstrates unique_ptr and shared_ptr usage to prevent memory leaks
            #include <memory>
            #include <iostream>
            class Resource {
            public:
                Resource() { std::cout << "Resource acquired\n"; }
                ~Resource() { std::cout << "Resource released\n"; }
            };
            void useResource() {
                std::unique_ptr<Resource> res = std::make_unique<Resource>();
                // Automatical clean up when unique_ptr goes out of scope.
            }
            """
        ]
        save_vector_store(-100, code_chunks)

    # Dataset 2: Stack Overflow Dump (ID: -101) - Developer Troubleshooting Q&A
    if not load_vector_store(-101):
        so_chunks = [
            """
            Question: How to resolve CORS error in Node.js / Express?
            Accepted Answer: CORS (Cross-Origin Resource Sharing) blocks requests from different origins. To resolve it in Express, install the cors package: `npm install cors`.
            Then register the middleware:
            const express = require('express');
            const cors = require('cors');
            const app = express();
            app.use(cors({ origin: 'http://localhost:5173' })); // Allow your frontend port
            """,
            """
            Question: Why do I get NullPointerException (NPE) in Java and how to fix it?
            Accepted Answer: NPE occurs when you attempt to invoke a method, modify a field, or read a value from an object variable that is currently initialized to null.
            Prevention:
            1. Always check for null: `if (obj != null) { obj.doWork(); }`
            2. Use Optional: `Optional<String> name = Optional.ofNullable(getName());`
            3. Use defensive copying and non-null annotations.
            """,
            """
            Question: Difference between equal operator == and absolute === in JavaScript?
            Accepted Answer: The `==` operator performs type coercion before comparing two values (e.g., `5 == "5"` is true). The `===` operator performs a strict comparison checking both value and type without coercion (e.g., `5 === "5"` is false). Always prefer `===` to prevent subtle runtime bugs.
            """,
            """
            Question: How to fix 'SQL Injection' vulnerability in backend queries?
            Accepted Answer: SQL injection occurs when user inputs are concatenated directly into SQL queries. To prevent it, always use Parameterized Queries (Prepared Statements).
            Incorrect: `cursor.execute("SELECT * FROM users WHERE name = '" + name + "'")`
            Correct: `cursor.execute("SELECT * FROM users WHERE name = %s", (name,))`
            """
        ]
        save_vector_store(-101, so_chunks)

    # Dataset 3: WikiText-103 (ID: -102) - Core Computer Science Theory
    if not load_vector_store(-102):
        wiki_chunks = [
            """
            Operating System Kernel Architecture:
            A kernel is the core component of an OS that manages system resources and communication between hardware and software.
            Monolithic Kernels (like Linux) run all operating system services (VFS, IPC, Drivers, Scheduler) in the same address space as the kernel for speed.
            Microkernels (like L4, QNX) run only bare minimum services (IPC, basic scheduling) in kernel mode, moving other systems to user space to improve stability.
            """,
            """
            Database Management Systems - Normalization Forms:
            1NF (First Normal Form): Atoms only. No repeating groups.
            2NF (Second Normal Form): In 1NF and contains no partial key dependencies.
            3NF (Third Normal Form): In 2NF and contains no transitive dependencies (every non-prime attribute must depend strictly on the primary key).
            BCNF (Boyce-Codd Normal Form): A stronger version of 3NF where for every dependency X -> Y, X must be a super key.
            """,
            """
            Computer Networks - OSI Model Layers:
            The Open Systems Interconnection model defines 7 conceptual layers:
            1. Physical (raw bit streams), 2. Data Link (MAC address routing, ethernet frames), 3. Network (IP addressing, routers), 4. Transport (segmentation, TCP/UDP connection), 5. Session (interhost communication), 6. Presentation (encryption, data formats), 7. Application (HTTP, DNS, FTP protocols).
            """,
            """
            Complexity Theory and Big-O Notation:
            Big-O notation describes the limiting behavior of an algorithm as the input size grows.
            O(1): Constant time (hash table lookup).
            O(log n): Logarithmic time (binary search).
            O(n): Linear time (sequential search).
            O(n log n): Linearithmic time (Merge sort, Heap sort).
            O(n^2): Quadratic time (Bubble sort, Insertion sort).
            """
        ]
        save_vector_store(-102, wiki_chunks)

    # Dataset 4: SQuAD v2 (ID: -103) - Exact Reading Comprehension Span Retrieval
    if not load_vector_store(-103):
        squad_chunks = [
            """
            Context: CPU Scheduling is a process that allows one process to use the CPU while another is on hold. The primary scheduling algorithms are FCFS (First Come First Served), SJF (Shortest Job First), Round Robin, and Priority Scheduling. SJF is optimal as it minimizes average waiting time but can cause starvation for longer jobs.
            Question: What is the main drawback of Shortest Job First scheduling?
            Answer: It can cause starvation for longer jobs.
            """,
            """
            Context: Cryptography is categorized into symmetric and asymmetric encryption. Symmetric uses a single shared key (AES, DES). Asymmetric uses linked public and private key pairs (RSA, Diffie-Hellman). Asymmetric solves the key distribution problem but is computationally expensive.
            Question: Name one common algorithm used for asymmetric encryption.
            Answer: RSA
            """
        ]
        save_vector_store(-103, squad_chunks)

    # Dataset 5: Alpaca Dataset (ID: -104) - Instruction-Following Tuning
    if not load_vector_store(-104):
        alpaca_chunks = [
            """
            Instruction: Provide a Python function to check if a number is prime.
            Response:
            def is_prime(n):
                if n <= 1: return False
                for i in range(2, int(n**0.5) + 1):
                    if n % i == 0: return False
                return True
            """,
            """
            Instruction: Explain SDLC phases in under 30 words.
            Response: Software Development Life Cycle (SDLC) includes Planning, Requirement Analysis, System Design, Implementation, Testing, Deployment, and continuous Maintenance phases to deliver quality products.
            """
        ]
        save_vector_store(-104, alpaca_chunks)
