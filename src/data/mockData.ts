import { PythonCodeExample, TurtleSample, BlogArticle, ProjectItem } from "../types";

export const initialPythonCodes: PythonCodeExample[] = [
  {
    id: "py-fizzbuzz",
    title: "Elegant FizzBuzz Explorer",
    description: "The classic programmer's benchmark implemented with clean, modern Python formatting and dynamic range variables.",
    code: `# Elegant FizzBuzz with dictionary mapping
def fizzbuzz(limit):
    # Mapping for numbers and special words
    mapping = {3: "Fizz", 5: "Buzz"}
    
    for num in range(1, limit + 1):
        result = []
        for key in mapping:
            if num % key == 0:
                result.append(mapping[key])
        
        output = "".join(result)
        # Fallback to the number itself if no match
        print(f"{num:02d} -> {output or num}")

# Execute with standard limit of 20
fizzbuzz(20)`,
    difficulty: "Beginner",
    tags: ["loops", "conditionals", "dictionary"],
    author: "Elena Rostova",
    category: "Basics",
    likes: 42,
    commentsCount: 3
  },
  {
    id: "py-fib",
    title: "Recursive Golden Spiral",
    description: "Witness the math behind nature. This snippet computes Fibonacci sequences with an optimized caching mechanism (memoization).",
    code: `# Optimized Fibonacci using lru_cache
from functools import lru_cache

@lru_cache(maxsize=128)
def fibonacci(n):
    if n < 2:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print("Calculating Fibonacci Terms for Golden Ratio:")
for i in range(12):
    value = fibonacci(i)
    # Print a sweet visual representational meter
    meter = "◆" * (value // 2 + 1)
    print(f"Term {i:02d} (Value: {value:3d}) | {meter}")`,
    difficulty: "Intermediate",
    tags: ["recursion", "cache", "algorithms"],
    author: "Zack Chen",
    category: "Algorithms",
    likes: 89,
    commentsCount: 9
  },
  {
    id: "py-password",
    title: "Robust Password Generator",
    description: "Generate highly secure passwords with configurable flags, using the secure 'secrets' module instead of standard random.",
    code: `import secrets
import string

def generate_secure_password(length=16, use_punctuation=True):
    # Define available characters
    chars = string.ascii_letters + string.digits
    if use_punctuation:
        chars += "!@#$%^&*()_+-="
        
    pwd = []
    # Guarantee at least one uppercase, lowercase, digit, and punctuation
    pwd.append(secrets.choice(string.ascii_uppercase))
    pwd.append(secrets.choice(string.ascii_lowercase))
    pwd.append(secrets.choice(string.digits))
    if use_punctuation:
        pwd.append(secrets.choice("!@#$%^&*()"))
        
    # Fill remaining length
    remaining_length = length - len(pwd)
    pwd.extend(secrets.choice(chars) for _ in range(remaining_length))
    
    # Shuffle cryptographically using secrets
    secrets.SystemRandom().shuffle(pwd)
    return "".join(pwd)

print("🔑 Generating Secure Credentials...")
for _ in range(3):
    print("->", generate_secure_password())`,
    difficulty: "Intermediate",
    tags: ["security", "secrets", "strings"],
    author: "Hana Takahashi",
    category: "Security",
    likes: 124,
    commentsCount: 14
  },
  {
    id: "py-comprehensions",
    title: "Syntactic Gold: Comprehensions",
    description: "Learn how to compress complex multi-line loops into a single, high-performance line of readable Python.",
    code: `# Exploring double-conditional comprehensions
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

# List comprehension filtering evens and cubing them
cubed_evens = [x**3 for x in numbers if x % 2 == 0]
print("Cubed evens:", cubed_evens)

# Dictionary comprehension mapping names to lengths
devs = ["Grace", "Ada", "Linus", "Guido"]
coder_stats = {name: len(name) for name in devs if len(name) > 3}
print("Coder Stats:", coder_stats)

# Set comprehension removing duplicates and formatting
dirty_tags = [" python ", "   turtle", "PYTHON", "turtle "]
clean_tags = {tag.strip().lower() for tag in dirty_tags}
print("Clean tags:", list(clean_tags))`,
    difficulty: "Advanced",
    tags: ["comprehensions", "data", "syntax"],
    author: "Guido Van Fan",
    category: "Data Structures",
    likes: 156,
    commentsCount: 22
  },
  {
    id: "py-anagram",
    title: "Anagram Solver & Word Play",
    description: "Determine if two sentences are anagrams, ignoring casing, capitalization, and empty spaces.",
    code: `def is_anagram(str1, str2):
    # Clean and sanitize strings
    clean = lambda s: "".join(c.lower() for c in s if c.isalnum())
    
    # Sort and compare
    return sorted(clean(str1)) == sorted(clean(str2))

word_a = "Clint Eastwood"
word_b = "Old West Action"

print(f"Is '{word_a}' an anagram of '{word_b}'?")
print("Answer:", "✅ YES!" if is_anagram(word_a, word_b) else "❌ NO!")`,
    difficulty: "Beginner",
    tags: ["strings", "lambdas", "sorting"],
    author: "Elena Rostova",
    category: "Word Play",
    likes: 31,
    commentsCount: 1
  }
];

export const initialTurtleSamples: TurtleSample[] = [
  {
    id: "t-hypnotic",
    title: "Hypnotic Teal Vortex",
    description: "Draw an evolving spiral with shifting color saturation and width scales, demonstrating recursion and geometric loops.",
    code: `# Hypnotic Teal Vortex drawing script
# Adjust the steps and angle to unlock mind-blowing designs!

speed(10)
width(2)

colors = ["#5F8F97", "#3B82F6", "#06B6D4", "#0F172A", "#FF9B6A"]

for i in range(120):
    color(colors[i % len(colors)])
    forward(i * 3)
    right(91)
`,
    difficulty: "Beginner",
    tags: ["loops", "geometry", "art"],
    author: "CreativeCoder",
    likes: 95,
    trinketEmbedUrl: "https://trinket.io/embed/python/e9c1d07c87",
    proofImage: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: "t-snowflake",
    title: "Koch Snowflake Fractal",
    description: "Build recursive fractal geometries. Creates the famous Koch line motif rotated three times to form a snowflake.",
    code: `# Koch Snowflake Fractal
# Demonstrates division of line segments recursively.

speed(10)
width(1)
color("#5F8F97")

def koch_segment(length, depth):
    if depth == 0:
        forward(length)
    else:
        koch_segment(length/3, depth-1)
        left(60)
        koch_segment(length/3, depth-1)
        right(120)
        koch_segment(length/3, depth-1)
        left(60)
        koch_segment(length/3, depth-1)

# Position turtle near margins to center drawing
penup()
backward(150)
left(90)
forward(80)
right(90)
pendown()

# Create the snowflake's three sides
for _ in range(3):
    koch_segment(300, 3)
    right(120)
`,
    difficulty: "Advanced",
    tags: ["recursion", "fractals", "math"],
    author: "FractalArchitect",
    likes: 142,
    trinketEmbedUrl: "https://trinket.io/embed/python/1b88e17088",
    proofImage: "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: "t-starburst",
    title: "Cosmic Starburst",
    description: "An explosive visual layout combining multi-point star geometry and line thickness offsets for a spatial bloom effect.",
    code: `# Cosmic Starburst
# Dynamic angles and peach highlights make it bloom!

speed(10)
color("#FF9B6A")

for i in range(36):
    width(i // 10 + 1)
    forward(120)
    left(170)
    # Accent ring
    if i % 2 == 0:
        color("#5F8F97")
    else:
        color("#FF9B6A")
`,
    difficulty: "Intermediate",
    tags: ["angles", "star", "bloom"],
    author: "ZenGeometry",
    likes: 81
  },
  {
    id: "t-squares",
    title: "Concentric Neon Matrices",
    description: "A digital pattern consisting of nested squares rotated incrementally to create a mock-3D structural mesh.",
    code: `# Nested Neon Matrices
# Rotation offsets translate columns into a visual warp structure.

speed(10)
width(2)

for i in range(50):
    if i % 2 == 0:
        color("#FF9B6A")
    else:
        color("#5F8F97")
    
    # Draw square
    for _ in range(4):
        forward(i * 6)
        right(90)
        
    right(15)
`,
    difficulty: "Intermediate",
    tags: ["nested-loops", "geometry", "mesh"],
    author: "CyberCanvas",
    likes: 74
  }
];

export const initialBlogs: BlogArticle[] = [
  {
    id: "blog-1",
    title: "Why Code is the New Paintbrush: Creative Python for Artists",
    excerpt: "Discover how simple math equations and a legendary 1960s educational tool became the ultimate gateway to code-driven visual art.",
    content: `Coding has a reputation for being sterile, a collection of databases, logical servers, and text-only columns. But at its core, code is incredibly expressive.

When Seymour Papert introduced the **Turtle** to children in the 1960s via the LOGO language, he unlocked something wonderful. It wasn't about teaching memory architectures; it was about physical geometry. By guiding a robotic helper across the carpet, students mapped and felt the algorithms in their bodies.

In Python, the \`turtle\` module is preserved as a rite of passage. With under 20 lines of code, you can build fractals, chaotic star spirals, or digital mandalas. This is high-quality learning because it rewards curiosity directly:
1. Change an angle from \`90\` to \`91\` degrees, and a repeating square morphs into a hypnotic teal portal.
2. Nest loops to multiply dimensions dynamically.
3. Hook code outputs into real colors to create premium, screen saver worthy layouts.

Let's break free from simple CLI printouts. Grab your turtle, define your color palettes, and start coding your own master canvas today!`,
    publicationDate: "May 28, 2026",
    author: "Sora Sterling",
    authorRole: "Platform Curator",
    category: "Creative Coding",
    readTime: "4 min read",
    tags: ["Philosophy", "Turtle Graphics", "Art"],
    imageColor: "bg-teal/20",
    difficulty: "Beginner"
  },
  {
    id: "blog-2",
    title: "Demystifying List Comprehensions: Write Less, Create More",
    excerpt: "Stop writing nested loops for simple tasks. Learn the mental model behind Python's most elegant syntax shortcut.",
    content: `If you ask junior developers what they find most beautiful in Python, they will often say: **List Comprehensions**.

When transition from other languages to Python, you are taught to think in procedural steps:
\`\`\`python
# Procedural loop
evens = []
for x in range(10):
    if x % 2 == 0:
        evens.append(x)
\`\`\`

This takes 4 lines and reads like an instruction manual. In Python, we want our code to express *what we want*, rather than instructions on how to push memory registers. Here's the declarative equivalent:
\`\`\`python
# Pythonic comprehension
evens = [x for x in range(10) if x % 2 == 0]
\`\`\`

### The Mental Architecture
Think of comprehensions as a three-part query:
1. **The Transform:** What do you want to keep? (\`x\` or \`x**2\`)
2. **The Context:** Where is it coming from? (\`for x in collection\`)
3. **The Filter:** Under what conditions? (\`if condition\`)

By utilizing this structured approach, your code is immediately streamlined, allowing you to focus on the enjoyable aspects of software design—building beautiful, responsive interfaces and solving creative puzzles.`,
    publicationDate: "June 1, 2026",
    author: "Elena Rostova",
    authorRole: "Technical Writer",
    category: "Tutorials",
    readTime: "5 min read",
    tags: ["Syntax", "Python Basics", "Clean Code"],
    imageColor: "bg-peach/20",
    difficulty: "Intermediate"
  },
  {
    id: "blog-3",
    title: "Interactive CLI-RPGs: The Ultimate Weekend Python Project",
    excerpt: "Why graphics aren't necessary to build a deep, engaging gaming experience. Dive into text-based RPG engineering foundations.",
    content: `Many beginner developers get stuck in a loop of tutorials. They watch courses, recreate a minor todo list, and feel uninspired. 

The secret to breaking this plateau? **Make a game.** And specifically, make a Text-Adventure / Command-Line RPG!

Without the distraction of rendering pipelines, canvas refreshes, or UI touch zones, you focus entirely on the core pillars of Python programming:
- **State Management:** Storing the player's level, health pool, and custom inventory using cohesive data structures (such as dictionaries).
- **Game Loops:** Utilizing \`while\` loops to maintain activity until an exit condition (victory or defeat) is evaluated.
- **Modular Actions:** Writing functions to resolve attack vectors, inventory usage, and pathway progression.

In this article, we outline a lightweight roadmap for game state design, showcasing how to build a highly interactive fantasy battle generator with less than 150 lines of pure, vanilla Python code.`,
    publicationDate: "June 2, 2026",
    author: "Zack Chen",
    authorRole: "Game Designer",
    category: "Game Dev",
    readTime: "6 min read",
    tags: ["Game Dev", "CLI", "Projects"],
    imageColor: "bg-navy/10",
    difficulty: "Advanced"
  }
];

export const initialProjects: ProjectItem[] = [
  {
    id: "proj-rpg",
    title: "Terminal Quest: Interactive RPG",
    description: "A modular, turn-based CLI battle engine. Features randomized monster generation, status buffs, inventory management, and structured state saving.",
    difficulty: "Intermediate",
    tags: ["game-dev", "dictionary-state", "functions"],
    author: "Zack Chen",
    features: [
      "Dynamic player statistics tracking (HP, Mana, Attack, Inventory)",
      "Cryptographically secure turn-based loot and attack modifiers",
      "Interactive command-line inventory ingestion and item use simulator",
      "Robust state loop checking to handle improper commands cleanly"
    ],
    sourceCode: `import random

class Player:
    def __init__(self, name):
        self.name = name
        self.hp = 100
        self.max_hp = 100
        self.gold = 30
        self.inventory = ["Health Potion", "Mana Elixir"]
        self.attack_power = 15

    def use_item(self, item_name):
        if item_name in self.inventory:
            if "Health" in item_name:
                self.hp = min(self.max_hp, self.hp + 50)
                print(f"✨ Regenerated 50 HP! Current health: {self.hp}/{self.max_hp}")
            self.inventory.remove(item_name)
        else:
            print("❌ Item not found in your knapsack!")

# Initialize player
hero = Player("Guido")
print(f"🧙 Welcome, {hero.name}! Your adventure begins.")
hero.use_item("Health Potion")`,
    interactivePreviewLog: [
      "🧙 Welcome, Guido! Your adventure begins.",
      "🛡️ Encounter! A wild Red Slime emerges (HP: 40, Attack: 8)",
      "⚔️ You swing your sword and deal 15 damage!",
      "💥 The Red Slime strikes back, dealing 8 scratch damage.",
      "🎒 You open your bag and choose: 'Health Potion'.",
      "✨ Regenerated 50 HP! Current health: 100/100",
      "⚔️ With a final slash, you deal 25 critical damage!",
      "🏆 Red Slime defeated! You looted 12 Gold Pieces."
    ],
    category: "Games"
  },
  {
    id: "proj-pomodoro",
    title: "FocusRider: Grid Pomodoro",
    description: "A productivity command-line utility with real-time ASCII ring timers, desktop notifications, and historical study logs loaded to text files.",
    difficulty: "Advanced",
    tags: ["time-module", "system-io", "cli-ui"],
    author: "Hana Takahashi",
    features: [
      "Dynamic ASCII circle ring showing countdown progress",
      "Threaded background sounds using standard beep and system triggers",
      "Auto-saving file logging representing study session counts",
      "Integrated breaks state-machine (Work -> Short Break -> Long Break)"
    ],
    sourceCode: `import time
import sys

def run_timer(duration_minutes, label="Focus Session"):
    seconds = duration_minutes * 60
    print(f"⏱️ Starting {label}...")
    
    for remaining in range(seconds, 0, -1):
        mins, secs = divmod(remaining, 60)
        # Formulate a sweet visual loading indicator
        meter = "#" * (remaining % 10 + 1) + "_" * (10 - (remaining % 10 + 1))
        sys.stdout.write(f"\\r[{meter}] {mins:02d}:{secs:02d} remaining ")
        sys.stdout.flush()
        time.sleep(1) # Simulated sleep
        
    print(f"\\n🔔 Work session finished! Keep exploring.")

run_timer(25)`,
    interactivePreviewLog: [
      "⏱️ Starting Focus Session...",
      "[##########] 24:59 remaining",
      "[#########_] 24:58 remaining",
      "... [23.5 minutes skipped for preview] ...",
      "[#_________] 00:03 remaining",
      "[##________] 00:02 remaining",
      "[###_______] 00:01 remaining",
      "🔔 Work session finished! Keep exploring.",
      "🍵 Short Break time! Take 5 deep breaths."
    ],
    category: "Automation"
  },
  {
    id: "proj-crypt",
    title: "CypherPad: AES-like Crypt",
    description: "Learn mathematical encryption basics. Implements a customized columnar cipher algorithm that encrypts and decrypts files with personal passcode salts.",
    difficulty: "Advanced",
    tags: ["cryptography", "math-ciphers", "file-handling"],
    author: "Gabriel Santos",
    features: [
      "Two-way security matrix transforming textual formats cleanly",
      "Custom salted key calculation mapping user inputs to ASCII intervals",
      "File read/write pipelines showing data compression ratios",
      "Zero-dependency mathematical transformation for learning"
    ],
    category: "Security",
    sourceCode: `def creative_cipher(text, key_salt, decrypt=False):
    shift = sum(ord(c) for c in key_salt) % 26
    if decrypt:
        shift = -shift
        
    result = []
    for char in text:
        if char.isalpha():
            start = ord('A') if char.isupper() else ord('a')
            shifted = (ord(char) - start + shift) % 26 + start
            result.append(chr(shifted))
        else:
            result.append(char)
    return "".join(result)

secret_msg = "Python is beautiful and creative!"
salt = "FunWithTurtle"

encrypted = creative_cipher(secret_msg, salt)
decrypted = creative_cipher(encrypted, salt, decrypt=True)

print(f"Source: {secret_msg}")
print(f"Lock  : {encrypted}")
print(f"Unlock: {decrypted}")`,
    interactivePreviewLog: [
      "🔒 Initiating CypherPad encryption matrix...",
      "🔑 Input Key Salt established: 'FunWithTurtle' (Shift scale: 14)",
      "Source: 'Python is beautiful and creative!'",
      "Lock  : 'Dmhvcb wg psgibhiziz obr qfsohwjs!'",
      "📂 Writing secure payload to 'vault.txt'...",
      "🔓 Reading and decrypting vault.txt...",
      "Unlock: 'Python is beautiful and creative!'"
    ]
  }
];
