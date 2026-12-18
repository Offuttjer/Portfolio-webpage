## Description
A C++ particle-deposition ("dirtball") terrain generator that goes beyond the class assignment to encode full-color `.bmp` biome maps from scratch with no external graphics libraries. It takes user parameters, drops dirtballs onto a 2D grid (`land_raw.txt`), normalizes elevation to a max of 255 (`land_normalized.txt`), renders an ASCII preview, and writes binary headers and pixel bytes to a `.bmp` file.
* **Structure:** I built this procedurally without objects. I did normalize, render a map in ASCII, and encode it in BMP. Everything is in `dirtball.cpp`, passing terrain data through multiple intermediate text files.
* **Goal:** Demonstrate file I/O and array manipulation, and go beyond the assignment to build something visually cool.
  
## Post-Mortem
* **What Went Right:** Saving intermediate stages (`land_raw.txt`, `land_normalized.txt`, `land_polished.txt`) made debugging the terrain math way easier. It was difficult to figure out that I needed to pad the lines and how the BMP header worked, but I got it working reliably.
* **Trade-Offs & Tech Debt:** I didn't build with modularity in mind. The simulation, normalization, ASCII rendering, and BMP encoding all live together in `dirtball.cpp`. On a v2 pass, I'd split those into focused modules (`TerrainGrid`, `Normalizer`, `BmpWriter`) and add deterministic seeds.
* **Next Iterations:** A neighbor-averaging smoothing pass for softer coastlines, steepest-descent river carving, and cleaner CLI presets.
