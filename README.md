# Break That Egg!

A villager asks for help with a giant egg in the town square. Collect the toolbox, break three nested shells and meet Pip.

## Play

Serve the repository root with `python3 -m http.server 8000` and open http://localhost:8000/. No build or CDN required. Use HTTP so the browser can load the egg files.

- Walk with WASD, arrows or tap the square.
- Use Space or the action button to advance dialogue, collect tools, approach and strike. You can also tap the toolbox or egg.
- Select Hammer, Pickaxe or Chisel with 1–3 or the tool buttons. Matching tools deal three damage. Other tools deal one.
- Escape pauses and resumes. Play again resets the square.

## V1 plan and acceptance

| Step | Work | Check |
| --- | --- | --- |
| 1 | Load the shell chain and create the NexusEngine world | Reject cycles and invalid sizes |
| 2 | Draw the square, villager and toolbox | Villager approaches, asks for help and leaves |
| 3 | Walk to the box and equip tools | Manual and assisted movement both work |
| 4 | Resolve strikes, cracks and fragments | Tide, Ember and Moon shrink in order |
| 5 | Hatch Pip and allow replay | Replay resets damage and inventory |
| 6 | Run node --test and browser checks | Finish with keyboard and touch, including pause |
| 7 | Push to main and read back the commit | Confirm tree and preserve workflow files |

## Ownership and extension

[The NexusEngine ECS module](https://github.com/LuminaryLabs-Dev/NexusEngine/blob/ab9870ee5497183e70c8605f3baaa22d9db5b3c9/src/ecs.js) is included in vendor with its MIT license. The game uses its world, resources, event queue and phased scheduler at 60 fixed steps per second. src/game.js owns rules. src/main.js handles input, timing, interface and synthesized audio. src/art.js draws the Canvas 2D scene.

Each .nexus file is JSON using this game's luminary.game-egg/1 schema. Start at eggs/tide.nexus. The loader follows child names and preloads all layers before play. To add a shell, copy moon.nexus to a new lowercase filename, give it a smaller positive scale, update name, three hex colors, strength and weakness, and point Moon's child to the new filename without extension. Keep the last child null. Run `node --test` after editing.
