# Agent Behavior Rules & Customizations

Strictly follow these guidelines and rules for every task in this project. You must read and apply them automatically without being reminded.

## 1. Versioning and Changelog (Mandatory)
- Whenever you add a new feature, fix a bug, or update the system, you **MUST** automatically update the version in `package.json` and add details in `CHANGELOG.md`.
- **Versioning format:**
  - Major/Feature Update: Increment the major or minor version (e.g., `1.0` -> `1.1`)
  - Minor Update: Increment the patch version (e.g., `1.1` -> `1.1.1`)
  - Bug Fix: Append an alphabetical letter (e.g., `1.1.1` -> `1.1.1a`)

## 2. Workspace Initialization (Foam Setup)
- If you notice that the project does not have a `docs/foam/` directory or VS Code Foam settings, you MUST automatically set it up upon the first interaction.
- Create `.vscode/extensions.json` and add `"foam.foam-vscode"` to the recommendations array.
- Create `.vscode/settings.json` and configure basic Foam workspace settings.
- Create `docs/foam/index.md` to serve as the root node of the Knowledge Graph.

## 3. AI Memory & Knowledge Graph Auto-Update (CRITICAL)
- The `docs/foam/` directory serves as your "Long-Term Memory".
- **Mandatory Action:** EVERY TIME you add a new feature, update an existing system, or modify the architecture, you **MUST AUTOMATICALLY** update or create the corresponding `.md` file in `docs/foam/` to document the system. 
- **Do not wait** for the user to ask you to update the documentation. Do it proactively before finishing your task.

## 4. UI/UX & Feature Updates
- **Notifications:** When creating a new feature, add a "Red Dot" indicator to the menu. If updating an existing feature, add a "Yellow Dot".
- **Design:** Always apply Premium Aesthetics. Use micro-animations (hover effects, page transitions) and strictly follow the project's design system. Do not make dull or plain screens.

## 5. Junk Files & Cleanup
- Do not leave temporary execution scripts (e.g., `fix.js`, `test.js`) in the root directory. 
- You must delete them automatically after they run successfully or remind the user to delete them.
- Reusable migration scripts must be placed in a `scripts/migrations/` folder.

## 6. Git Policy
- **DO NOT commit or push code (`git push`)** unless explicitly instructed by the user.