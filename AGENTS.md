# AGENTS.md - AWS WAF Visual Designer Guidelines

## Build/Test Commands
```bash
# Dev server: npm run dev (runs on http://localhost:5173)
# Build: npm run build
# Preview: npm run preview
# TypeScript check: npx tsc --noEmit
# Lint: npm run lint (when configured)
```

## Project Architecture
- **Frontend**: React + TypeScript + Vite
- **State**: Zustand store for rule data and UI state
- **Visual**: React Flow for canvas, Monaco Editor for JSON
- **Styling**: Tailwind CSS
- **Validation**: ajv for JSON schema validation

## Code Style Guidelines
- **Imports**: React/external libs first, then local imports with type imports separated
- **Components**: PascalCase, export as named exports
- **Types**: Use `type` imports, define in `/src/types/` directory
- **State**: Zustand stores in `/src/store/` directory
- **Styling**: Use Tailwind classes, avoid custom CSS

## Key Files
- `/src/types/waf.ts` - AWS WAF Rule types and AST definitions
- `/src/store/wafStore.ts` - Main state management
- `/src/components/` - React components organized by feature
- `/src/components/nodes/` - React Flow custom node components

## Development Notes
- Rule data auto-saves to localStorage
- JSON ↔ Canvas sync through AST conversion
- Invalid JSON blocks canvas updates
- Use existing AWS WAF field patterns from types