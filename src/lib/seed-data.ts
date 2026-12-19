import type { Difficulty } from "@/types/examly";

export interface SeedTopic {
  slug: string;
  name: string;
  description: string;
}

export interface SeedSubject {
  slug: string;
  code: string;
  name: string;
  shortDescription: string;
  semester: number;
  order: number;
  topics: SeedTopic[];
}

export interface SeedQuestion {
  subjectSlug: string;
  topicSlug: string;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
  examTag: string;
}

export const SEED_SUBJECTS: SeedSubject[] = [
  {
    slug: "operating-systems",
    code: "CS301",
    name: "Operating Systems",
    shortDescription: "Scheduling, deadlocks, virtual memory, and concurrency primitives.",
    semester: 4,
    order: 1,
    topics: [
      {
        slug: "cpu-scheduling",
        name: "CPU Scheduling",
        description: "FCFS, SJF, Round Robin, SRTF, turnaround and waiting time analysis.",
      },
      {
        slug: "deadlocks",
        name: "Deadlocks",
        description: "Coffman conditions, Banker's algorithm, and resource allocation graphs.",
      },
      {
        slug: "memory-management",
        name: "Memory Management",
        description: "Paging, TLB effective access time, segmentation, and page replacement.",
      },
      {
        slug: "synchronization",
        name: "Synchronization",
        description: "Semaphores, mutexes, race conditions, and classic IPC problems.",
      },
    ],
  },
  {
    slug: "database-systems",
    code: "CS302",
    name: "Database Systems",
    shortDescription: "Relational theory, normalization, indexing, and ACID transactions.",
    semester: 5,
    order: 2,
    topics: [
      {
        slug: "normalization",
        name: "Normalization",
        description: "Functional dependencies, candidate keys, 2NF, 3NF, BCNF decomposition.",
      },
      {
        slug: "sql-relational-algebra",
        name: "SQL & Relational Algebra",
        description: "Joins, nested queries, aggregation, and relational completeness.",
      },
      {
        slug: "transactions",
        name: "Transactions & Concurrency",
        description: "Conflict serializability, 2PL, timestamp ordering, and isolation levels.",
      },
      {
        slug: "indexing",
        name: "Indexing & B+ Trees",
        description: "Clustered vs non-clustered indexes, B+ tree order, and hashing.",
      },
    ],
  },
  {
    slug: "computer-networks",
    code: "CS303",
    name: "Computer Networks",
    shortDescription: "TCP/IP layering, congestion control, routing, and subnetting.",
    semester: 5,
    order: 3,
    topics: [
      {
        slug: "transport-layer",
        name: "Transport Layer",
        description: "TCP three-way handshake, congestion control, flow control, and UDP.",
      },
      {
        slug: "ip-routing",
        name: "IP & Routing",
        description: "CIDR subnetting, IPv4 fragmentation, Dijkstra, and Bellman-Ford routing.",
      },
      {
        slug: "data-link",
        name: "Data Link & MAC",
        description: "Stop-and-Wait, Go-Back-N, Selective Repeat, CRC, and CSMA/CD.",
      },
      {
        slug: "application-layer",
        name: "Application Layer",
        description: "HTTP persistent connections, DNS hierarchy, SMTP, and TLS basics.",
      },
    ],
  },
  {
    slug: "data-structures-algorithms",
    code: "CS201",
    name: "Data Structures & Algorithms",
    shortDescription: "Complexity bounds, trees, graph traversals, and dynamic programming.",
    semester: 3,
    order: 4,
    topics: [
      {
        slug: "complexity",
        name: "Asymptotic Analysis",
        description: "Master theorem, recurrence relations, and Big-O/Theta/Omega bounds.",
      },
      {
        slug: "trees-heaps",
        name: "Trees & Heaps",
        description: "AVL rotations, BST traversals, binary heap construction, and tries.",
      },
      {
        slug: "graphs",
        name: "Graphs",
        description: "BFS, DFS, topological sort, minimum spanning trees, and shortest paths.",
      },
      {
        slug: "dynamic-programming",
        name: "Dynamic Programming",
        description: "Optimal substructure, memoization, knapsack, LCS, and matrix chain.",
      },
    ],
  },
  {
    slug: "computer-organization",
    code: "CS202",
    name: "Computer Organization",
    shortDescription: "Pipelining hazards, cache hierarchy, addressing modes, and arithmetic.",
    semester: 3,
    order: 5,
    topics: [
      {
        slug: "pipelining",
        name: "Pipelining",
        description: "Speedup, structural/data/control hazards, forwarding, and stalls.",
      },
      {
        slug: "cache-memory",
        name: "Cache Memory",
        description: "Direct-mapped, set-associative indexing, hit ratio, and write policies.",
      },
      {
        slug: "number-representation",
        name: "Number Representation",
        description: "Two's complement arithmetic, overflow, and IEEE 754 floating point.",
      },
      {
        slug: "isa-control",
        name: "ISA & Control Unit",
        description: "Addressing modes, RISC vs CISC, and microprogrammed control.",
      },
    ],
  },
  {
    slug: "theory-of-computation",
    code: "CS304",
    name: "Theory of Computation",
    shortDescription: "Finite automata, grammars, pushdown machines, and decidability.",
    semester: 6,
    order: 6,
    topics: [
      {
        slug: "regular-languages",
        name: "Regular Languages",
        description: "DFA/NFA equivalence, minimization, regular expressions, pumping lemma.",
      },
      {
        slug: "context-free-grammars",
        name: "Context-Free Grammars",
        description: "Ambiguity, Chomsky normal form, pushdown automata, closure properties.",
      },
      {
        slug: "turing-machines",
        name: "Turing Machines",
        description: "Recursively enumerable languages, Church-Turing thesis, variants.",
      },
      {
        slug: "decidability",
        name: "Decidability & Reducibility",
        description: "Halting problem, Rice's theorem, and mapping reductions.",
      },
    ],
  },
];

export const SEED_QUESTIONS: SeedQuestion[] = [
  // Operating Systems (7)
  {
    subjectSlug: "operating-systems",
    topicSlug: "cpu-scheduling",
    prompt:
      "Three processes P1, P2, and P3 arrive at time 0 with burst times 10, 4, and 2 milliseconds respectively. Under non-preemptive Shortest Job First (SJF) scheduling, what is the average waiting time?",
    options: ["2.67 ms", "3.33 ms", "5.33 ms", "6.00 ms"],
    correctIndex: 0,
    explanation:
      "SJF orders the processes as P3 (2 ms), P2 (4 ms), then P1 (10 ms). Their waiting times are 0, 2, and 6 ms. The average waiting time is (0 + 2 + 6) / 3 = 2.67 ms.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "operating-systems",
    topicSlug: "cpu-scheduling",
    prompt:
      "Which scheduling algorithm is provably optimal for minimizing average waiting time when all processes are known in advance and preemption is allowed?",
    options: [
      "Round Robin with small quantum",
      "Shortest Remaining Time First (SRTF)",
      "Priority Scheduling with aging",
      "Multilevel Feedback Queue",
    ],
    correctIndex: 1,
    explanation:
      "SRTF always executes the ready process with the smallest remaining CPU burst, minimizing total completion time and therefore yielding the minimum possible average waiting time.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "operating-systems",
    topicSlug: "deadlocks",
    prompt:
      "A system has 3 processes, each requiring at most 4 instances of the same resource type. What is the minimum number of resource instances needed to guarantee that the system is deadlock-free?",
    options: ["9", "10", "11", "12"],
    correctIndex: 1,
    explanation:
      "In the worst case, each of the 3 processes holds 3 instances (1 fewer than needed), requiring 3 × 3 = 9 instances. Adding 1 more instance guarantees at least one process can finish and release its resources, so the minimum is 10.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "operating-systems",
    topicSlug: "deadlocks",
    prompt:
      "Which Coffman condition is violated when a process must release all currently held resources before requesting any new resources?",
    options: ["Mutual Exclusion", "Hold and Wait", "No Preemption", "Circular Wait"],
    correctIndex: 1,
    explanation:
      "Releasing currently held resources prior to making a new request ensures a process never waits for resources while holding others, which directly breaks the Hold and Wait condition.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "operating-systems",
    topicSlug: "memory-management",
    prompt:
      "A paged memory system has a TLB lookup time of 10 ns, main memory access time of 100 ns, and a TLB hit ratio of 90%. What is the effective memory access time (EMAT)?",
    options: ["110 ns", "120 ns", "130 ns", "190 ns"],
    correctIndex: 1,
    explanation:
      "EMAT = h(t + m) + (1 - h)(t + 2m) = 0.9(10 + 100) + 0.1(10 + 200) = 99 + 21 = 120 ns.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "operating-systems",
    topicSlug: "memory-management",
    prompt:
      "Which page replacement algorithm can suffer from Belady's Anomaly when the number of allocated frames increases?",
    options: ["Least Recently Used (LRU)", "Optimal (Belady's MIN)", "First-In First-Out (FIFO)", "Second-Chance Clock with LRU stack"],
    correctIndex: 2,
    explanation:
      "FIFO does not satisfy the stack inclusion property, so certain reference strings experience strictly more page faults when additional physical frames are granted.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "operating-systems",
    topicSlug: "synchronization",
    prompt:
      "A counting semaphore is initialized to 7. Subsequently, 20 wait (P) operations and 15 signal (V) operations are completed on it. What is the resulting value of the semaphore?",
    options: ["-2", "0", "2", "12"],
    correctIndex: 2,
    explanation:
      "Each wait decrements the semaphore by 1 and each signal increments it by 1: 7 - 20 + 15 = 2.",
    difficulty: "easy",
    examTag: "GATE",
  },

  // Database Systems (7)
  {
    subjectSlug: "database-systems",
    topicSlug: "normalization",
    prompt:
      "Consider relation R(A, B, C, D) with functional dependencies A -> B, B -> C, and C -> D. What is the highest normal form satisfied by R?",
    options: ["1NF only", "2NF only", "3NF only", "BCNF"],
    correctIndex: 1,
    explanation:
      "The sole candidate key is A. There are no partial dependencies (single-attribute key), so R is in 2NF. However, B -> C and C -> D are transitive dependencies of non-prime attributes on A, violating 3NF.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "database-systems",
    topicSlug: "normalization",
    prompt:
      "Every binary relation (a relation with exactly two attributes) is always guaranteed to be in which normal form?",
    options: ["1NF only", "2NF only", "3NF only", "BCNF"],
    correctIndex: 3,
    explanation:
      "With only two attributes (A, B), the only non-trivial FDs possible are A -> B, B -> A, or both. In every case, the left-hand side of each non-trivial FD is a superkey, so the relation is always in BCNF.",
    difficulty: "medium",
    examTag: "Core",
  },
  {
    subjectSlug: "database-systems",
    topicSlug: "sql-relational-algebra",
    prompt:
      "What does the following SQL query return when the Employees table contains NULL values in the manager_id column?",
    codeSnippet: "SELECT COUNT(*) - COUNT(manager_id)\nFROM Employees;",
    options: [
      "Always 0",
      "The number of employees with a non-NULL manager_id",
      "The number of employees whose manager_id is NULL",
      "A syntax error due to subtracting aggregates",
    ],
    correctIndex: 2,
    explanation:
      "COUNT(*) counts all rows including NULLs, whereas COUNT(manager_id) ignores rows where manager_id is NULL. Their difference equals the exact number of rows with NULL manager_id.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "database-systems",
    topicSlug: "sql-relational-algebra",
    prompt:
      "In relational algebra, which operation is derived rather than part of the minimal five basic operators?",
    options: ["Selection", "Projection", "Set Difference", "Natural Join"],
    correctIndex: 3,
    explanation:
      "The basic operators are selection, projection, union, set difference, and Cartesian product (plus rename). Natural join is expressed using Cartesian product, selection, and projection.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "database-systems",
    topicSlug: "transactions",
    prompt:
      "A schedule is conflict-serializable if and only if its precedence (serialization) graph satisfies which property?",
    options: [
      "It is strongly connected",
      "It is acyclic (contains no directed cycles)",
      "Every vertex has in-degree at least 1",
      "It is bipartite",
    ],
    correctIndex: 1,
    explanation:
      "Each directed edge Ti -> Tj indicates a conflicting pair requiring Ti before Tj. A topological ordering (equivalent serial schedule) exists if and only if the graph has no cycles.",
    difficulty: "easy",
    examTag: "GATE",
  },
  {
    subjectSlug: "database-systems",
    topicSlug: "transactions",
    prompt:
      "Which locking protocol guarantees both conflict serializability and freedom from cascading rollbacks?",
    options: [
      "Basic Two-Phase Locking (2PL)",
      "Conservative Two-Phase Locking",
      "Strict Two-Phase Locking",
      "Read Uncommitted Locking",
    ],
    correctIndex: 2,
    explanation:
      "Strict 2PL holds all exclusive (write) locks until the transaction commits or aborts. No other transaction can read uncommitted writes, preventing cascading rollbacks while preserving serializability.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "database-systems",
    topicSlug: "indexing",
    prompt:
      "Why do relational databases predominantly use B+ trees rather than standard B trees for disk-based range indexes?",
    options: [
      "B+ trees never require node splits during insertion",
      "B+ tree leaf nodes store keys in unsorted order for faster writes",
      "Internal nodes omit record pointers, increasing fan-out, and leaves are linked for fast range scans",
      "B+ trees use O(1) lookup time regardless of table size",
    ],
    correctIndex: 2,
    explanation:
      "By placing all data pointers only in leaf nodes, B+ tree internal nodes fit more search keys per disk block (reducing tree height), and linked leaves allow sequential range scans without revisiting parent nodes.",
    difficulty: "medium",
    examTag: "Core",
  },

  // Computer Networks (7)
  {
    subjectSlug: "computer-networks",
    topicSlug: "transport-layer",
    prompt:
      "In TCP congestion control, what happens to the congestion window (cwnd) and slow-start threshold (ssthresh) when a retransmission timeout (RTO) occurs?",
    options: [
      "ssthresh = cwnd / 2, cwnd = 1 MSS",
      "ssthresh = cwnd / 2, cwnd = ssthresh",
      "ssthresh stays unchanged, cwnd = cwnd / 2",
      "ssthresh = 1 MSS, cwnd = cwnd / 2",
    ],
    correctIndex: 0,
    explanation:
      "On a timeout (severe congestion), TCP sets ssthresh to half of the current cwnd and resets cwnd to 1 MSS, re-entering slow start.",
    difficulty: "easy",
    examTag: "GATE",
  },
  {
    subjectSlug: "computer-networks",
    topicSlug: "transport-layer",
    prompt:
      "Why does TCP use a three-way handshake instead of a two-way handshake to establish a connection?",
    options: [
      "To encrypt the session payload before data transfer",
      "To negotiate the IP packet TTL value",
      "To synchronize initial sequence numbers in both directions and avoid stale duplicate SYNs",
      "To bypass NAT traversal checks",
    ],
    correctIndex: 2,
    explanation:
      "Both endpoints must advertise and acknowledge their own initial sequence numbers (ISNs). A third ACK confirms the client actually initiated the connection, preventing delayed duplicate SYNs from opening ghost connections.",
    difficulty: "medium",
    examTag: "Core",
  },
  {
    subjectSlug: "computer-networks",
    topicSlug: "ip-routing",
    prompt:
      "How many usable host IPv4 addresses are available in a /26 subnet?",
    options: ["30", "62", "64", "126"],
    correctIndex: 1,
    explanation:
      "A /26 subnet leaves 32 - 26 = 6 host bits, giving 2^6 = 64 total addresses. Subtracting the network address and broadcast address leaves 62 usable host addresses.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "computer-networks",
    topicSlug: "ip-routing",
    prompt:
      "Which issue affects distance-vector routing protocols such as RIP, and is partially mitigated by split horizon with poisoned reverse?",
    options: [
      "ARP spoofing",
      "Count-to-infinity problem",
      "TCP head-of-line blocking",
      "Fragmentation reassembly loss",
    ],
    correctIndex: 1,
    explanation:
      "When a link fails, neighboring distance-vector routers can bounce increasingly high hop counts back and forth (count-to-infinity). Split horizon avoids advertising a route back along the interface from which it was learned.",
    difficulty: "medium",
    examTag: "Core",
  },
  {
    subjectSlug: "computer-networks",
    topicSlug: "data-link",
    prompt:
      "If a Go-Back-N ARQ protocol uses a 4-bit sequence number field, what is the maximum permissible sender window size?",
    options: ["8", "15", "16", "31"],
    correctIndex: 1,
    explanation:
      "For a k-bit sequence number, Go-Back-N allows at most 2^k - 1 unacknowledged frames so the receiver can distinguish new frames from retransmissions. Here, 2^4 - 1 = 15.",
    difficulty: "easy",
    examTag: "GATE",
  },
  {
    subjectSlug: "computer-networks",
    topicSlug: "data-link",
    prompt:
      "For Ethernet using CSMA/CD, the minimum frame transmission time must be at least what multiple of the maximum one-way propagation delay (Tp)?",
    options: ["Tp", "2 × Tp", "3 × Tp", "4 × Tp"],
    correctIndex: 1,
    explanation:
      "To guarantee a sender detects a collision before finishing transmission, the frame transmission time must be at least the round-trip propagation delay (2 × Tp).",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "computer-networks",
    topicSlug: "application-layer",
    prompt:
      "Which DNS query mode places the burden of contacting each authoritative name server in the hierarchy on the local DNS resolver rather than on the root server?",
    options: [
      "Recursive query from resolver to root",
      "Iterative query from resolver to hierarchy",
      "Anycast broadcast lookup",
      "Reverse PTR caching",
    ],
    correctIndex: 1,
    explanation:
      "With iterative resolution, each queried server replies with a referral to the next closer server, keeping root and TLD servers stateless and low-overhead while the local resolver performs the traversal.",
    difficulty: "easy",
    examTag: "Midsem",
  },

  // Data Structures & Algorithms (7)
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "complexity",
    prompt: "What is the tight asymptotic time complexity of the recurrence T(n) = 2T(n/2) + n log n?",
    options: ["Theta(n)", "Theta(n log n)", "Theta(n log^2 n)", "Theta(n^2)"],
    correctIndex: 2,
    explanation:
      "Here a = 2, b = 2, so n^(log_b a) = n. Since f(n) = n log^1 n = Theta(n^(log_b a) log^k n) with k = 1, the extended Master Theorem yields Theta(n log^(k+1) n) = Theta(n log^2 n).",
    difficulty: "hard",
    examTag: "GATE",
  },
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "complexity",
    prompt:
      "Building a binary max-heap from an unsorted array of n elements using bottom-up Floyd's heapify runs in which worst-case time complexity?",
    options: ["O(n)", "O(n log n)", "O(log n)", "O(n^2)"],
    correctIndex: 0,
    explanation:
      "Most nodes sit near the leaves and sift down only a constant number of levels. Summing h / 2^h over all heights converges to a constant multiple of n, giving O(n) total time.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "trees-heaps",
    prompt:
      "Given the preorder traversal [A, B, D, E, C] and inorder traversal [D, B, E, A, C] of a binary tree, what is the postorder traversal?",
    options: [
      "[D, E, B, C, A]",
      "[D, B, E, C, A]",
      "[E, D, B, C, A]",
      "[D, E, C, B, A]",
    ],
    correctIndex: 0,
    explanation:
      "A is the root (first in preorder). Inorder splits into left subtree [D, B, E] and right subtree [C]. From preorder, B is the left child with left D and right E. Postorder visits left, right, root: D, E, B, C, A.",
    difficulty: "medium",
    examTag: "Midsem",
  },
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "trees-heaps",
    prompt:
      "In an AVL tree, which sequence of rotations resolves an imbalance caused by inserting into the right subtree of the left child of the unbalanced node?",
    options: [
      "Single Right rotation",
      "Single Left rotation",
      "Left rotation on left child, then Right rotation on node",
      "Right rotation on right child, then Left rotation on node",
    ],
    correctIndex: 2,
    explanation:
      "This is the Left-Right (LR) case. First rotate the left child left to convert it into an LL configuration, then perform a right rotation on the unbalanced ancestor.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "graphs",
    prompt:
      "Why can Dijkstra's algorithm fail to find correct shortest paths when a graph contains negative-weight edges?",
    options: [
      "Its priority queue cannot store negative integers",
      "It assumes settling a vertex yields its final shortest path, which a later negative edge can violate",
      "It enters an infinite loop on any directed graph",
      "It computes maximum spanning trees instead",
    ],
    correctIndex: 1,
    explanation:
      "Dijkstra greedily locks in the vertex with the smallest tentative distance, relying on non-negative edge weights so no future path through unvisited vertices can produce a shorter distance.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "graphs",
    prompt:
      "A directed graph admits a topological ordering of its vertices if and only if it is:",
    options: [
      "Strongly connected",
      "A directed acyclic graph (DAG)",
      "A complete directed graph",
      "Eulerian",
    ],
    correctIndex: 1,
    explanation:
      "Any directed cycle creates a circular precedence constraint where no vertex in the cycle can appear first. Conversely, every finite DAG has at least one source vertex and thus a valid topological order.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "data-structures-algorithms",
    topicSlug: "dynamic-programming",
    prompt:
      "What is the time complexity of the standard bottom-up dynamic programming solution for the 0/1 Knapsack problem with n items and integer capacity W?",
    options: ["O(n log W)", "O(n + W)", "O(n × W)", "O(2^n)"],
    correctIndex: 2,
    explanation:
      "The DP table contains (n + 1) × (W + 1) states, and each entry is computed in O(1) time from the previous row, resulting in O(n × W) pseudo-polynomial time.",
    difficulty: "easy",
    examTag: "GATE",
  },

  // Computer Organization (7)
  {
    subjectSlug: "computer-organization",
    topicSlug: "pipelining",
    prompt:
      "A 5-stage pipeline has stage delays of 10, 12, 15, 11, and 12 ns, with negligible pipeline register overhead. What is the maximum clock frequency of the pipelined processor?",
    options: ["16.7 MHz", "66.7 MHz", "83.3 MHz", "100 MHz"],
    correctIndex: 1,
    explanation:
      "The pipeline clock period is bounded by the slowest stage: 15 ns. The maximum clock frequency is 1 / (15 × 10^-9 s) ≈ 66.67 MHz.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "computer-organization",
    topicSlug: "pipelining",
    prompt:
      "Consider the following MIPS instruction sequence without forwarding hardware. Which hazard occurs between the two instructions?",
    codeSnippet: "ADD  R1, R2, R3\nSUB  R4, R1, R5",
    options: [
      "Structural hazard on the ALU",
      "Read-After-Write (RAW) data hazard on R1",
      "Write-After-Read (WAR) anti-dependence hazard on R1",
      "Control hazard caused by branching",
    ],
    correctIndex: 1,
    explanation:
      "The SUB instruction reads R1 before ADD writes the updated value of R1 back in the WB stage, creating a true Read-After-Write (RAW) data hazard.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "computer-organization",
    topicSlug: "cache-memory",
    prompt:
      "A 32-bit byte-addressable CPU uses a 64 KB direct-mapped cache with 64-byte blocks. How many bits are used for the tag, index, and block offset respectively?",
    options: [
      "16 tag, 10 index, 6 offset",
      "18 tag, 8 index, 6 offset",
      "14 tag, 12 index, 6 offset",
      "16 tag, 12 index, 4 offset",
    ],
    correctIndex: 0,
    explanation:
      "Block size 64 B -> 6 offset bits. Number of lines = 64 KB / 64 B = 1024 -> 10 index bits. Remaining tag bits = 32 - 10 - 6 = 16 bits.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "computer-organization",
    topicSlug: "cache-memory",
    prompt:
      "In a write-back cache, what extra metadata bit per cache line indicates that the line has been modified and must be written to lower memory upon eviction?",
    options: ["Valid bit", "Dirty bit", "Reference bit", "Parity bit"],
    correctIndex: 1,
    explanation:
      "The dirty bit tracks modifications made only in the cache. Clean evicted lines can be discarded directly, avoiding unnecessary memory writes.",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "computer-organization",
    topicSlug: "number-representation",
    prompt:
      "What is the 8-bit two's complement representation of the decimal integer -18?",
    options: ["11101110", "11101101", "10010010", "11101010"],
    correctIndex: 0,
    explanation:
      "+18 in 8-bit binary is 00010010. Invert all bits to get 11101101, then add 1 to obtain 11101110.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "computer-organization",
    topicSlug: "number-representation",
    prompt:
      "In IEEE 754 single-precision (32-bit) floating-point format, how many bits are allocated to the sign, exponent, and fraction (mantissa) fields?",
    options: [
      "1 sign, 7 exponent, 24 fraction",
      "1 sign, 8 exponent, 23 fraction",
      "1 sign, 11 exponent, 20 fraction",
      "2 sign, 8 exponent, 22 fraction",
    ],
    correctIndex: 1,
    explanation:
      "IEEE 754 single precision uses 1 sign bit, an 8-bit biased exponent (bias 127), and a 23-bit explicit fraction field (with an implicit leading 1 for normalized numbers).",
    difficulty: "easy",
    examTag: "Core",
  },
  {
    subjectSlug: "computer-organization",
    topicSlug: "isa-control",
    prompt:
      "Which addressing mode is most directly suited for implementing position-independent branch instructions?",
    options: [
      "Immediate addressing",
      "Direct absolute addressing",
      "PC-relative addressing",
      "Register indirect addressing",
    ],
    correctIndex: 2,
    explanation:
      "PC-relative addressing adds a signed offset to the current program counter, so branches remain valid regardless of where the code segment is loaded in memory.",
    difficulty: "medium",
    examTag: "Core",
  },

  // Theory of Computation (7)
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "regular-languages",
    prompt:
      "What is the minimum number of states required in a DFA over {0, 1} that accepts all binary strings divisible by 5 (leading zeros permitted, empty string accepted as 0)?",
    options: ["4", "5", "6", "10"],
    correctIndex: 1,
    explanation:
      "By modular arithmetic, only the remainder modulo 5 matters (states r0 through r4). State r0 is both start and accepting, yielding exactly 5 minimal states.",
    difficulty: "easy",
    examTag: "GATE",
  },
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "regular-languages",
    prompt:
      "Which of the following languages over {a, b} is NOT regular?",
    options: [
      "Strings containing an even number of a's",
      "Strings ending in 'ab'",
      "Strings of the form a^n b^n for n >= 0",
      "Strings of length divisible by 3",
    ],
    correctIndex: 2,
    explanation:
      "A finite automaton has only finitely many states and cannot count an unbounded number of a's to match an equal number of b's. This is easily proven via the Pumping Lemma.",
    difficulty: "easy",
    examTag: "Midsem",
  },
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "context-free-grammars",
    prompt: "Under which set operation are context-free languages NOT closed?",
    options: ["Union", "Concatenation", "Kleene star", "Intersection"],
    correctIndex: 3,
    explanation:
      "CFLs are closed under union, concatenation, and Kleene star, but not under intersection: {a^n b^n c^m} and {a^m b^n c^n} are both CFLs, yet their intersection {a^n b^n c^n} is not.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "context-free-grammars",
    prompt:
      "If a context-free grammar is converted into Chomsky Normal Form (CNF), every derivation of a non-empty string of length n takes exactly how many production steps?",
    options: ["n", "2n - 1", "2n + 1", "n^2"],
    correctIndex: 1,
    explanation:
      "In CNF, binary rules (A -> BC) increase the string length by 1 and are applied n - 1 times, followed by n terminal rules (A -> a). Total steps: (n - 1) + n = 2n - 1.",
    difficulty: "medium",
    examTag: "GATE",
  },
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "turing-machines",
    prompt:
      "A language L is recursive (decidable) if and only if:",
    options: [
      "L is finite",
      "L is accepted by a pushdown automaton",
      "Both L and its complement are recursively enumerable (Turing-recognizable)",
      "L can be described by a context-free grammar",
    ],
    correctIndex: 2,
    explanation:
      "By dovetailing recognizers for L and its complement in parallel, at least one is guaranteed to accept any input string, allowing a Turing machine to halt and decide membership.",
    difficulty: "medium",
    examTag: "Core",
  },
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "decidability",
    prompt: "Which of the following decision problems is undecidable?",
    options: [
      "Whether a given DFA accepts a finite language",
      "Whether two regular expressions generate the same language",
      "Whether a given context-free grammar is empty",
      "Whether a given Turing machine halts on an empty tape",
    ],
    correctIndex: 3,
    explanation:
      "Checking whether a Turing machine halts on the empty tape reduces directly from the general Halting Problem and is therefore undecidable. The other three are decidable.",
    difficulty: "easy",
    examTag: "GATE",
  },
  {
    subjectSlug: "theory-of-computation",
    topicSlug: "decidability",
    prompt:
      "Rice's theorem states that every non-trivial semantic property of which class of languages is undecidable?",
    options: [
      "Regular languages",
      "Deterministic context-free languages",
      "Recursively enumerable languages recognized by Turing machines",
      "Finite languages",
    ],
    correctIndex: 2,
    explanation:
      "Rice's theorem proves that no algorithm can decide any non-trivial property of the language L(M) recognized by an arbitrary Turing machine M.",
    difficulty: "medium",
    examTag: "Core",
  },
];
