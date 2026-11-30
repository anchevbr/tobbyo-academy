---
title: Welcome to the course
status: published
description: How this free Python and AI course works, why reading and checking code matters even when AI can write it, how to run code in your browser, and how to learn well.
objectives:
  - "Know what you will be able to build by the end of the course"
  - "Run, change and reset a piece of Python code in your browser"
  - "Explain why people who can read and check code are still needed, even when AI writes it"
  - "Know how exercises, hints, XP, streaks and the certificate work"
  - "Have a simple plan for learning a little every day"
---
Welcome! You are about to learn to **program**: to write instructions that a computer follows. You do not need to know anything about computers or maths to start. If you can read this sentence and use a mouse or a touch screen, you have everything you need.

By the end of this course you will have written games, calculators, a program that reads real data and finds patterns in it, and finally a small **neural network**: the same kind of idea that sits inside modern artificial intelligence. You will build it yourself, step by step, so you will understand exactly what it does.

That is a long way from here. So we start at the very beginning, and we go one small step at a time.

## What is Python?

People talk to each other in languages like English, Spanish or Japanese. To give instructions to a computer, we use a **programming language**. A programming language has words and rules, just like a human language, but it is much stricter: the computer only understands it if every word and every symbol is exactly right.

**Python** is the programming language you will learn in this course. It is one of the most popular programming languages in the world. Scientists use it to study the weather and the stars. Banks use it to check payments. Video game studios use it to build tools. Almost every artificial intelligence project uses it. And it is famous for being easy to read, which makes it a very good first language.

Here is a tiny piece of Python. Even before you know any Python, you can probably guess what it does:

```python run
print("Good morning!")
```

It shows the words `Good morning!` on the screen. That is all. You will learn exactly how it works in the next lessons.

## Running code

The box above is a **code cell**. A code cell holds a small program that you can run right here on this page.

To run it, press the **Run** button under it. If you are typing inside a code cell, you can also press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> (on a Mac, <kbd>⌘</kbd> + <kbd>Enter</kbd>). Whatever the program shows appears under the code. That is called the **output**.

The first time you run code, it takes a few seconds. Your browser is downloading Python, the program that reads and runs your code. After that, it starts almost instantly, and it stays ready while you move from lesson to lesson.

Try it now with this cell:

```python run
print("Hello from Tobbyo Academy!")
print("This is my first output.")
```

You should see two lines of output, in the same order as the two lines of code.

## Change it, break it, fix it

Every code cell can be edited. Click inside it and type, like in a text box. Then run it again and see what changed.

Try these, one at a time, in the cell below:

1. Change the word `Hello` to `Hi` and run it.
2. Change the text to your own name and run it.
3. Delete one of the quotation marks `"` and run it. Python shows an **error**: a message that says it could not understand something. That is fine! You will learn to read these messages in a later lesson.
4. Press **Reset** to put the original code back.

```python run
print("Hello, my name is Python.")
```

You cannot break anything by experimenting. Your code runs in a safe, closed box inside your browser. It cannot change the files on your computer, and nothing you type is sent anywhere. So be brave: change the examples, try odd ideas, make mistakes on purpose. Programmers learn by trying things and watching what happens.

> **Tip:** Reading an example teaches you a little. Changing it and running it again teaches you much more.

## Why learn to code when AI can write it?

Today, there are **AI assistants** that can write code. You type "write me a program that adds up my pocket money", and a few seconds later, there it is. So why learn to program at all?

Because of one simple question: **how do you know it works?** How do you know that the program does **exactly** what you wanted, every time, and not something slightly different?

Here is a tiny program. It looks as if it adds two and two. Before you press **Run**, guess what it will show:

```python run
print("2" + "2")
```

Most people expect `4`. Python shows `22`. Nothing is broken: Python did exactly what the code said, but the code did not mean what it **looked** like it meant. (You will find out why in Module 2.) Small surprises like this are everywhere, in code written by beginners, by experts, and by AI. A program can look perfectly sensible and still give the wrong answer.

AI assistants are amazing helpers, and you may use them a lot one day. But remember three things about them:

- **They guess what you mean.** They only have your words, and words can mean more than one thing.
- **They can be wrong while sounding completely sure.** An AI does not feel unsure the way a person does, so a mistake can look just as confident as a correct answer.
- **They do not carry the responsibility.** If a program charges a customer twice, or gives a pupil the wrong mark, a person has to notice, explain and fix it.

Think of a calculator. It does sums faster than anyone, but we still learn maths at school. Why? So that when you press a key twice by mistake and the calculator says a sandwich costs 450 euros, you **know** something is wrong. Or think of a satnav: it plans the route, but a driver who can read the road notices when it is about to send the car the wrong way down a one-way street.

Code is the same. Whoever wrote it, a person, a team or an AI, someone has to **read** it, **predict** what it will do, **test** it and **fix** it. That skill never gets old. In fact, the more code AI writes, the more the world needs people who can understand it and check it.

This course is about making you one of those people. In every lesson you will predict what code does before you run it. You will learn to read error messages, to test your programs properly (Module 7), and, near the end of the course, how AI language models actually work and how to use them responsibly (Module 17).

## How each lesson works

Every lesson follows the same rhythm:

1. **An idea from everyday life.** Programming ideas are usually ideas you already know from cooking, shopping, travelling or playing games. We start there.
2. **A small example.** A few lines of code that show the idea. Run it.
3. **What happens, step by step.** We explain how Python reads the example, line by line.
4. **Your turn.** Exercises where you write or fix code yourself, and a short quiz.
5. **Key ideas and new words.** A short summary to remember, and the meaning of every new word.

Lessons are short enough to finish in one sitting: most take between 20 and 40 minutes, including the exercises.

## Exercises, hints and solutions

An **exercise** gives you a small task and a code box with some code to start from. Write your answer in the box, then press **Check my answer**. Python runs your code and checks it. Then:

- If everything is right, you see a green message and earn **XP** (experience points).
- If something is not right yet, you see a message that says what was expected and what your program did. Change your code and check again. You can check as many times as you like.

Stuck? Press **Hint**. Each press shows one more hint, from a small nudge to almost the full answer. If you are still stuck, **Show solution** shows one correct answer. You can still finish the lesson after that, but that exercise will not give you XP, so try the hints first.

The **Run** button inside an exercise runs your code without checking it. Use it often, to see what your program prints before you check it.

Here is your first exercise. Change the program so that it prints exactly the sentence asked for.

```exercise
title: Say you are ready
prompt: |
  Change the program so that it prints exactly this line:

  `I am ready to learn Python`
starter: |
  print("Hello")
solution: |
  print("I am ready to learn Python")
tests: |
  check(output != "", "Your program does not print anything yet.")
  check(output.strip() == "I am ready to learn Python", "Print exactly: I am ready to learn Python. Check the spelling and the capital letters. Your program printed: " + output.strip())
hints:
  - "Replace the word Hello with the new sentence. Keep the quotation marks around it."
  - "Capital letters matter: I and Python start with capital letters, the other words do not."
  - "The whole line is: print(\"I am ready to learn Python\")"
```

And a second one, where you add a line instead of changing one.

````exercise
title: Two lines about you
prompt: |
  The program prints one line. Add a **second** line under it that prints the words `I like` followed by anything you like, for example:

  ```text
  My name is Sam
  I like football
  ```

  Use your own name and your own favourite thing.
starter: |
  print("My name is Sam")
solution: |
  print("My name is Sam")
  print("I like football")
tests: |
  check(len(output_lines) == 2, "Your program should print exactly two lines. It printed {}.".format(len(output_lines)))
  check(output_lines[0].startswith("My name is "), "The first line should start with: My name is")
  check(output_lines[1].startswith("I like ") and len(output_lines[1]) > len("I like "), "The second line should start with I like and then say what you like.")
hints:
  - "Each print() shows one line. Write a second print() on a new line under the first one."
  - "Copy the first line, paste it underneath, and change the text inside the quotation marks."
  - "For example: print(\"I like football\")"
````

## XP, streaks and finishing a lesson

As you learn, you collect points and keep track of your progress:

- **XP (experience points).** You earn 20 XP for each exercise, 50 XP for each checkpoint challenge, 5 XP for each quiz question you answer correctly the first time, and 10 XP for finishing a lesson.
- **Streak.** The number of days in a row on which you finished something in the course. Even ten minutes a day keeps it going.
- **Finishing a lesson.** At the end of each lesson, when you have done its exercises and its quiz, press **Mark lesson complete**. The lesson gets a tick in the course content list.
- **Finishing a module.** A module is a group of lessons about one topic. When you finish every lesson in it, you earn a 50 XP bonus.

Your progress is saved in this browser only. There is no account and no password. If you want to continue on another computer, open the course page, press **Export progress**, and import the file on the other computer.

## Checkpoints, the final exam and the certificate

At the end of each module there is a **checkpoint**: a slightly bigger challenge that uses everything from that module. Checkpoints show you, and us, that the ideas really fit together in your head.

At the very end of the course there is a **final exam**: 40 multiple-choice questions in 60 minutes. Pass it and you receive a free **certificate of completion** from Tobbyo Academy, with a code that anyone can use to check that it is real. It shows what you learned. It is not an official school or university qualification.

## How to learn well

Learning to program is like learning to swim or to play an instrument: you get better by doing it a little, often. A few habits make a big difference:

- **A little every day beats a lot once a week.** Thirty minutes a day is a very good pace. At an hour a day, you finish the course in about three months.
- **Type the code yourself.** It is tempting to copy and paste. Typing it makes your fingers and your eyes learn the shapes of Python.
- **Run things often.** Write a line, run it, look at the output. Small steps make mistakes easy to find.
- **Say what each line does, out loud or in your head.** "This line shows the word Hello." If you cannot say it, read that part of the lesson again.
- **Being stuck is normal.** Every programmer is stuck sometimes, many times a day. Read the error, use a hint, take a short break, and try again. Getting unstuck is how you learn.

```quiz
- q: "What is Python?"
  options:
    - "A programming language: words and rules for giving instructions to a computer"
    - "A website where you watch videos about computers"
    - "A part inside the computer that makes it faster"
  answer: 0
  explain: "Python is a programming language. You write instructions in it, and the computer follows them."
- q: "You change the code in a code cell and now it shows an error. What can you do to get the original code back?"
  options:
    - "Close the browser"
    - "Press Reset"
    - "Nothing, the code is lost"
  answer: 1
  explain: "Reset puts back the code that the lesson started with. Experiment as much as you like."
- q: "Can a mistake in a code cell damage your computer?"
  options:
    - "Yes, so be very careful"
    - "No. The code runs in a safe box inside the browser and cannot change your files"
  answer: 1
  explain: "Your code runs in a closed, safe box in the browser. Mistakes only produce error messages, which help you learn."
- q: "An AI assistant writes a program for you. What should you do before you trust it?"
  options:
    - "Nothing: programs written by AI are always correct"
    - "Read it, run it and test it, to check that it does exactly what you wanted"
    - "Make it longer, so it looks more professional"
  answer: 1
  explain: "AI can write code that looks right but is wrong. Someone who understands code has to check it, and this course teaches you how."
- q: "You are stuck on an exercise. What is the best thing to try first?"
  options:
    - "Show the solution straight away"
    - "Read the message under the exercise, then press Hint"
    - "Skip the whole module"
  answer: 1
  explain: "The message tells you what was expected. Hints help one step at a time, and you still earn the XP."
- q: "Which plan works best for learning to program?"
  options:
    - "Five hours once a month"
    - "A little every day, typing and running the code yourself"
    - "Reading every lesson without running any code"
  answer: 1
  explain: "Short, regular practice where you type and run code yourself is the fastest way to learn."
```

## Key ideas

- A **program** is a set of instructions for a computer. **Python** is the language you will write them in.
- Press **Run** (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>) to run a code cell. What it shows is the **output**.
- Change the examples and run them again. **Reset** brings the original back. You cannot break anything.
- Exercises are checked when you press **Check my answer**. Use **Hint** before **Show solution**.
- A little practice every day, typing the code yourself, is the best way to learn.
- AI can write code, but someone still has to understand it and check that it does exactly what was meant. Reading, predicting and testing code is a skill that never gets old.

## New words

- **Program**: a set of instructions that a computer follows.
- **Programming language**: a language with exact words and rules for writing programs. Python is one.
- **Code**: the instructions you write in a programming language.
- **Code cell**: a box on the page that holds code you can run.
- **Output**: what a program shows when it runs.
- **Error**: a message from Python saying it could not understand or do something.
- **AI assistant**: a computer program that can answer questions and write text or code from your instructions.
- **XP**: experience points, which you earn by finishing exercises, quizzes and lessons.
