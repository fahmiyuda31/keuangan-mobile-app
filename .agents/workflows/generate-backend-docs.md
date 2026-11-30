---
description: Generate comprehensive backend documentation
---

# Generate Backend Documentation Workflow

This workflow is designed to generate standard, comprehensive documentation for any backend project, documentation structure. The goal is to produce a consistent documentation format regardless of the specific backend framework or language used.

## Steps

1. **Analyze Project Structure and Tech Stack**
   - Review `package.json`, `go.mod`, `pom.xml`, `requirements.txt`, etc., to identify the Tech Stack (Runtime, Framework, DB, Auth, libraries).
   - Review the database schema/models (e.g., in `models/`, `entities/`, `schema.prisma`).
   - Review routing and controllers (e.g., in `routes/`, `controllers/`, `handlers/`).
   - Review business logic (e.g., in `services/`, `usecases/`).

2. **Generate `doc/ARCHITECTURE.md`**
   - Describe the architectural pattern used (e.g., Layered Architecture, Clean Architecture).
   - Detail the technology stack in use.
   - Outline the high-level folder structure and its purpose.

3. **Generate `doc/CODE_STRUCTURE.md`**
   - Provide a detailed breakdown of the project directories.
   - Explain file naming conventions and the responsibilities of each layer (e.g., Controllers handle HTTP, Services handle logic, Repositories handle DB).

4. **Generate `doc/ERD.md`**
   - Document the Entity Relationship Diagram or simply describe the database tables and their relationships.
   - Include columns, data types, primary keys, and foreign keys.

5. **Generate `doc/API_DOC.md`**
   - Document standard REST API endpoints (GET, POST, PUT, DELETE).
   - Provide request parameters (Body, Query, Params) and expected response formats.
   - Note any authentication/authorization requirements for endpoints.

6. **Generate `doc/FLOW.md`**
   - Describe the main business processes and data flows sequentially.
   - Use Markdown lists or Mermaid sequence diagrams to illustrate how requests move through the system (e.g., Router -> Controller -> Service -> Repository -> Database).

7. **Generate/Update `README.md`**
   - Write a clear project title and short description.
   - Summarize the main features in a table.
   - List prerequisites and installation instructions (`npm install`, `go mod download`, etc.).
   - Explain how to configure environment variables (`.env`).
   - Provide commands to run the project in development and production modes.
   - Include a table of contents linking to the files in the `doc/` folder.

## Execution Rules
- Always use Indonesian language (Bahasa Indonesia) as the default language for the documentation unless requested otherwise.
- Always use relative paths (e.g., `doc/ARCHITECTURE.md`) for links in `README.md` and between files to ensure they are clickable in editors and git platforms.
- Ensure the output is well-formatted Markdown with tables, code blocks, and clear headings.
- Create the `doc/` folder if it doesn't already exist before generating the files.
- You can use Mermaid diagrams for `FLOW.md` and `ERD.md` if the user's Markdown viewer supports it, or use descriptive text and tables.