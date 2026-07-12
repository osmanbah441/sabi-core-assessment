# F1: Study Screener Interface

An accessible React user interface built on Vite for screening 50 research
abstracts using keyboard-driven actions and persistent local storage.

```bash
cd F1/study-screener
npm install
npm run dev
```

## Keyboard Shortcuts

- **i**: Include
- **e**: Exclude
- **f**: Flag
- **back arrow ←**: Previous (Up)
- **forward arrow →**: Next (Down)

## Architecture & Directory Structure

To ensure enterprise-grade scalability, the project separates business logic,
state composition, and visual primitives using a modular presentation-and-data
layer architecture.

```text
src/
├── components/          # Reusable UI Primitives (Stateless/Presentational)
├── screens/             # Page Layouts & Global Orchestration
├── repositories/        # Data Layer Abstraction (Repository Pattern)
├── hooks/               # Custom React hooks (e.g., useKeyboardNavigation)
├── App.jsx              # Main Root Bootstrapper
```

---

## Architectural Choices

### 1. The Repository Pattern

Instead of letting components read and write directly to `localStorage` or
execute brittle fetch methods inside event handlers, all data transactions are
offloaded to a **Repository Layer**.

- **Decoupled Business Logic:** Components only know _what_ data they need, not
  _where_ it comes from.
- **Production Readability:** In this prototype stage, the system uses a
  `LocalStorageRepository`. If this system transitions to a live API sync path
  tomorrow, you only need to swap it for a `RemoteApiRepository` without
  refactoring your UI primitives or screens.

### 2. Screens vs. UI Components

- **Components (`/components`):** Pure, highly reusable UI blocks. They do not
  know about global states or data lifecycles. They rely entirely on top-down
  properties (props) and handle specific focus states.
- **Screens (`/screens`):** Structural layout wrappers. A screen acts as the
  smart orchestrator—fetching data from the repository, tracking the active
  index pointer, injecting keyboard events down to the tree, and arranging the
  components cleanly.
