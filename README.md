# playground

Small, unrelated experiments. Each one lives alone in `projects/`.

| Project | What it is |
|---|---|
| [head-tracked-3d](projects/head-tracked-3d/) | Turns the screen into a window onto a 3D room, using the webcam to follow your head |

## Rules

- One folder per project: `projects/<kebab-case-name>/`.
- A project owns everything it needs: dependencies, lockfile, `.gitignore`, tests, docs and README. Any language or stack is fine.
- Projects never import from each other, and nothing is installed or configured at the repo root.
- Browser projects prefix their `localStorage` keys with the project name, because every project on the same `localhost` port shares storage.
- Deleting a project means deleting its folder and its row above.

## Adding a project

Create the folder, add a README with the commands to run it, and add a row to the table.
