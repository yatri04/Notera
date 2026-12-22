const paths=[
 ['Interviews','Recognise patterns and practise coding problems.','#e1f1e7','#218063','<rect x="6" y="10" width="47" height="34" rx="4"/><path d="M3 44H57L53 50H7Z" fill="#fff8de"/><path d="M23 21L16 27L23 33M36 21L43 27L36 33M32 18L27 36" stroke="#fff" fill="none"/>'],
 ['College','Follow your semester syllabus, unit by unit.','#eeebfb','#9078c5','<path d="M14 27V41Q29 53 46 41V26"/><path d="M2 21L30 8L58 21L30 35Z"/><path d="M30 21L51 27V42" fill="none"/><path d="M48 49L51 40L54 49Z" fill="#ffce6b"/>'],
 ['GATE','Plan your revision for GATE CS and DA.','#fff0d0','#eeab40','<circle cx="26" cy="32" r="22"/><circle cx="26" cy="32" r="15" fill="#fff9eb"/><circle cx="26" cy="32" r="7"/><path d="M26 32L51 7"/><path d="M40 18L41 10L51 2L50 10L58 9L48 19Z" fill="#6d9b81"/>'],
 ['School','Find your chapters for Classes 10, 11 and 12.','#fbe5da','#eb9165','<path d="M22 13Q30 -3 38 13" fill="none"/><rect x="6" y="30" width="48" height="22" rx="6"/><path d="M11 49V27Q11 11 30 11Q49 11 49 27V49Q49 55 43 55H17Q11 55 11 49Z"/><rect x="18" y="32" width="24" height="17" rx="4" fill="#ffddab"/><path d="M19 38H41M36 38V42M26 22H34" fill="none"/>']
];
const catalog=[
[0,'DSA patterns','Arrays & hashing:Frequency maps,Prefix sums,Sorting|Two pointers:Opposite ends,Fast and slow pointers|Sliding window:Fixed window,Variable window|Search & recursion:Binary search,Backtracking|Trees & graphs:Tree traversal,Breadth-first search,Depth-first search|Dynamic programming:Memoisation,Tabulation'],
[0,'System design','Foundations:Latency and throughput,Scalability|Architecture:Load balancing,Caching,Queues|Storage:Replication,Sharding'],
[0,'Object-oriented design','Core ideas:Classes and objects,Inheritance,Polymorphism|Design principles:SOLID,Composition|Patterns:Factory,Strategy'],
[1,'Database management','Relational model:Keys,Relational algebra|SQL:Joins,Subqueries|Database design:Functional dependencies,Normalisation,Decomposition|Transactions:ACID,Concurrency control'],
[1,'Operating systems','Processes:Threads,CPU scheduling|Synchronisation:Semaphores,Deadlocks|Memory:Paging,Virtual memory'],
[1,'Computer networks','Network layers:OSI model,TCP/IP|Routing:IP addressing,Subnetting|Transport:TCP,UDP'],
[2,'GATE CS','Programming & algorithms:C programming,Data structures,Time complexity,Graph algorithms|Computer organisation:Instruction formats,Cache mapping,Pipelining|Core subjects:Operating systems,Computer networks,DBMS,Theory of computation,Compiler design,Digital logic|Mathematics & aptitude:Discrete mathematics,Linear algebra,Calculus,Probability,General aptitude'],
[2,'GATE DA','Mathematics:Probability and statistics,Linear algebra,Calculus and optimisation|Programming:Python,Data structures,Algorithms|Data & AI:Databases,Data warehousing,Machine learning,Artificial intelligence|Aptitude:General aptitude'],
[3,'Class 10','Mathematics:Real numbers,Polynomials,Triangles|Science:Chemical reactions,Life processes,Electricity|Social science:Nationalism in India,Resources and development'],
[3,'Class 11','Mathematics:Sets,Functions,Trigonometry|Physics:Motion,Laws of motion|Chemistry:Atomic structure,Chemical bonding|Biology:The living world,Cell structure'],
[3,'Class 12','Mathematics:Matrices,Integrals,Probability|Physics:Electrostatics,Current electricity|Chemistry:Solutions,Electrochemistry|Biology:Genetics,Evolution']
].map(([goal,title,chapters],id)=>({id,goal,title,chapters:chapters.split('|').map(s=>{let [name,list]=s.split(':');return {name,topics:list.split(',')}})}));
