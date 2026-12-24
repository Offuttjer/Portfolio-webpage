# Rotor Machine (CSE 240)

## Description
I built a two-wheel, Enigma-inspired rotor cipher in C++ for CSE 240, earning an A while working within a starter architecture dictated by the assignment. The CLI parses flags (`-i`, `-e`, `-d`, `-r`) to load configuration data, open input/output streams, set rotor starting positions, and run encode or decode passes. In Fablewright Manor's point-and-click framing, I see it as a great fit for a hidden coded message that players decode using the rotor rules—even though it shipped as a standalone command-line tool.

## Role
C++ Developer (CSE 240 Coursework)

## Post-Mortem
- **Pragmatic triage over over-engineering:** I originally tried to isolate argument parsing in a `checkFlag` helper using pass-by-reference parameters, but ran into C-string/flag bugs and variable-shadowing headaches. Pulling the parsing back into `main()`—and adding explicit bounds and stream checks—got a reliable build across the finish line.
- **What's missing:** It only handles a constrained alphabet rather than full alphanumeric text or Unicode. Adding a third rotor would be straightforward mechanical expansion, that would mirror the historical machine.
- **If I rebuilt it for fun:** I'd port the core cipher to JavaScript for browser-native puzzles, and I'd love to explore expressing the rotor state transitions in a purely functional language like Scheme to see how immutable state changes the math.
