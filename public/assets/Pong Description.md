## Description
This is Classic Pong built from scratch in Python (3.12) and Pygame (2.6) with a twist. I included a variant called **Quad Pong**, a four-sided survival mode where the game ends as soon as the first player gives up 5 points.

* **Structure:** I aimed to practice clean OOP principles (and learned along the way that I didn't do as well on this project as I would have liked). I split the codebase across eight modules and used `pygame.math.Vector2` for movement and collisions.
* **Goal:** Build the original from scratch without a tutorial to practice OOP, game loops, and splitting code into clean modules.

---

## Post-Mortem

### What Went Right
* **Making the AI Fun to Beat:** Making a computer opponent *perfect* in Pong is easy; making it *beatable* is the real challenge. I solved this by introducing an invisible "lead" ball that travels ahead of the actual ball for the AI to track, paired with a bit of randomness in the AI paddle's speed so it reacts naturally rather than playing robotically.
* **Modular Structure:** Breaking the project into separate modules made it much easier to extend the Classic Pong code into Quad Pong, and I kept the core game loop structure clean.
* **Using the Right Tools:** I gave myself permission to rely on tools others have already built (`Pygame` and `pygame.math.Vector2`), which made development far more enjoyable than trying to code everything from scratch in C.

### What Broke & Trade-Offs
* **Local Input Bottleneck:** Cramming 3 players onto one keyboard and 1 onto the mouse wasn't realistic. If I were to develop this further, I would split Quad Pong up so players could join from separate computers.
* **Inheritance Mistake:** Because the ball and paddle shared several features, I initially made the ball a child of the `Paddle` class. That caused headaches later on, and it taught me firsthand what I had been taught in class about proper abstraction and inheritance.

### Next Iterations
* Add controller support for local Quad Pong—or networking so it can be played over the internet.
* Add audio, visual polish (like hit effects), and a cleaner UI.
