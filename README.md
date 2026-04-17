# 🌊 Flow

> Flow is a streamlined platform enabling teams and solo developers to efficiently manage software projects from issue creation to code delivery.

**Flow's core philosophy is absolute simplicity and ease of use.** Built with a focus on a minimal UI and neutral colors (inspired by premium tools like Linear), we remove the clutter of traditional project management tools, giving you the fastest path from idea to shipped code.

---

## ✨ Features
- **Issue Tracking:** Create, organize, and assign issues seamlessly.
- **Built-in Kanban Boards:** Visualize workflows and track progress intuitively using our fast, structured agile boards.
- **GitHub & GitLab Integrations:** Integrated workflows mapping issues directly to your code branches and Pull/Merge requests.
- **Simplicity First:** Zero-configuration project setup for immediate productivity.

## 🏗️ Architecture & Tech Stack
Flow is built as a robust monorepo, ensuring scalable and maintainable development.

### Core Stack
- **Frontend:** [Vite](https://vitejs.dev/) + [React](https://react.dev/), layered with [shadcn/ui](https://ui.shadcn.com/) for a sleek, minimal, and highly functional aesthetic.
- **Backend:** [NestJS](https://nestjs.com/) (Node.js framework)
- **Database:** PostgreSQL (ORM to be finalized)
- **Language:** TypeScript across the entire stack
- **Monorepo Management:** [Turborepo](https://turbo.build/) & [pnpm](https://pnpm.io/)

### Workspace Structure
```text
flow/
├── apps/
│   ├── api/          # NestJS backend application
│   └── web/          # React + Vite frontend application (Planned)
├── packages/
│   ├── core/         # Shared business logic and domain models
│   ├── env/          # Shared environment configurations and validation
│   └── eslint-config/# Shared ESLint configuration
```

## 🚀 Getting Started

*(Note: Flow is currently in active development. Specific infrastructure prerequisites—such as database setup—will be detailed later.)*

### Core setup
1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd flow
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Start the development servers:**
   ```bash
   pnpm run dev
   ```

## 🛠️ Scripts & Commands
From the root directory, you can run:

- `pnpm run dev` - Starts all applications in development mode.
- `pnpm run build` - Builds all applications and packages.
- `pnpm run test` - Runs tests across the workspace.
- `pnpm run lint` - Lints the entire codebase.

## 🔒 Status & Contributing
**Flow** is currently a closed-source, proprietary project. External open-source contributions are not being accepted at this time.
