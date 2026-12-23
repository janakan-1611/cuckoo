# Pendulum Chime: The Clockmaker's Survival

A complete three-level HTML5 Canvas survival game built with vanilla JavaScript.

## Run locally

Serve the project directory with any static server, for example:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/pendulum-chime-survival/`.

## Controls

- `W/A/S/D` or arrow keys: move the pantograph input
- Mouse drag: move the pantograph input and hold to draw
- Hold `Space`: draw
- `E`: increase pantograph scale
- `Q`: recalibrate the pantograph
- `P` / `Escape`: pause or return to the menu
- `R`: restart the current level

## Objective

Trace the miniature blueprint by moving the pantograph output onto the giant wall. The
game measures completion by covered blueprint points and accuracy by the distance
between traced samples and required path points. Level 1 requires 70%, Level 2
requires 75%, and Level 3 requires 80% accuracy.

## Implementation

The project uses HTML5 Canvas, CSS, and vanilla JavaScript modules. It includes a
delta-time animation loop, linked-point pantograph geometry, temperature scaling,
pendulum timing, moving cuckoo weights, collision penalties, sound synthesis, and
complete menu, level, pause, failure, and victory states.

## Development milestones

2. Add HTML5 canvas structure

3. Create game engine and animation loop

4. Implement game state management

5. Design clockmaker attic environment

6. Add wooden clockwork environment assets

7. Implement player movement controls

8. Create pendulum animation system

9. Build two-node pantograph mechanism

10. Implement linked arm scaling mechanics

11. Add pantograph alignment controls

12. Create miniature blueprint system

13. Add giant wall drawing surface

14. Implement scaled blueprint tracing

15. Add drawing accuracy calculation

16. Create ambient temperature system

17. Implement expansion phase mechanics

18. Implement contraction phase mechanics

19. Add dynamic pantograph calibration

20. Build clockmaker survival HUD

21. Add Level 1 tutorial gameplay

22. Implement Level 1 completion system

23. Build multi-node pantograph system

24. Add cuckoo weight movement system

25. Implement cuckoo weight collision detection

26. Add obstacle repositioning mechanics

27. Build Level 2 thermal challenge

28. Implement Level 2 difficulty balancing

29. Build Level 3 survival environment

30. Add unsynchronized cuckoo weight challenges

31. Implement Level 3 survival mechanics

32. Add win and game over screens

33. Implement instant restart functionality

34. Add sound effects and clock chimes

35. Polish UI and optimize gameplay

36. Add level transition animations

37. Improve responsive canvas rendering

38. Fix pantograph scaling and collision bugs

39. Update README and gameplay documentation

40. Perform final three-level gameplay testing
