---
name: github-integration
description: Guidelines and exact formatting rules for creating and linking GitHub issues and project tasks.
---

# GitHub Task, Issue, Milestone & Branching Guidelines

This skill provides the mandatory guidelines and layout format for managing GitHub tasks, issues, milestones, feature branches, and project cards before starting any feature development or refactoring code.

## When to Use
Use this whenever creating a new issue/milestone on GitHub or setting up git feature branches to plan and track development work.

## Feature Branching Rule
1. Always create a dedicated feature branch from `dev` named `feature/<feature-name>` (e.g. `feature/super-admin-delete`).
2. **NEVER** work or commit directly on `dev`.

## Milestone Rules
1. Create a GitHub Milestone for the feature/request if it does not exist.
2. Set the Milestone description to include explicit branching instructions for the development team:
   ```markdown
   ⚠️ **KETENTUAN BRANCHING UNTUK TIM DEV**:
   - **DILARANG** kerjakan/commit langsung di branch `dev`!
   - Pengerjaan WAJIB menggunakan branch: `feature/<feature-name>` (checkout dari branch `dev`).
   ```
3. Set `due_on` date if specified.

## Mandatory Issue Format
The issue body/description MUST follow this exact structure:

```markdown
## Description
<A description of the task/feature and what it accomplishes>

## Action Items
- [ ] <first task item>
- [ ] <second task item>

> [!IMPORTANT]
> **Branching Requirement for Dev Team**:
> Pengerjaan task ini WAJIB menggunakan branch `feature/<feature-name>` (dibuat dari branch `dev`). Jangan commit/push langsung ke branch `dev`.
```

Keep action items concise and prefix them with `- [ ]` (or `- [x]` when completed).

## 4. Labels & Assignees Assignment Rule
1. **Repository Labels (Wajib Diisi)**:
   - Tipe task: `enhancement` (fitur baru/peningkatan), `bug` (perbaikan bug), `documentation` (dokumentasi).
   - Domain task: `api` (backend/API), `ui` (frontend/tampilan), `integration` (integrasi sistem/gateway/MQTT), `development` (proses pengembangan aktif).
   - Pastikan setiap issue yang dibuat memiliki minimal 2-3 label yang relevan (contoh: `['enhancement', 'development', 'api']` atau `['enhancement', 'development', 'ui']`).
2. **Assignees (Wajib Diisi)**:
   - Assign issue ke developer yang mengerjakan task tersebut (misal `ravelwareFahmi`).

## 5. Project Board & Metadata Linking
1. Link each issue to the created GitHub Milestone.
2. Link each issue to the relevant GitHub Project board (`GITHUB_PROJECT` in `.env`).
3. Set the project item metadata:
   - **Status**: Update column to **"In progress"** prior to writing code.
   - **Size**: Tetapkan estimasi ukuran task (`XS`, `S`, `M`, `L`, `XL`).
   - **Start date**: Tanggal mulai pengerjaan task.
4. **Status Transition Rule**:
   - DILARANG mengubah status ke **"In Review"** atau **"Done"** sebelum kode selesai di-commit dan **berhasil di-push** ke remote repository (`origin/<feature-branch>`).
   - Selama pengerjaan dan sebelum push ke remote dilakukan, status task **wajib tetap "In progress"**.

## 6. Post-PR Approval & Task Completion Workflow (Jira & GitHub)
Setiap kali Pull Request (PR) selesai di-approve atau di-merge ke branch `dev`:
1. **Update Status Jira ke "Done"**: Transisikan status tiket Jira terkait menjadi **"Done"**, dan pastikan item di GitHub Project Board juga berstatus **"Done"**.
2. **Kirim Komentar Walkthrough di Jira**: Posting ringkasan teknis dan walkthrough hasil pengerjaan (fitur, deliverables, automated & manual tests, link PR & issue) sebagai komentar pada tiket Jira.
3. **Centang Seluruh Checklist Action Items**: AI Agent WAJIB mencentang seluruh action items (`* [x]` di Jira dan `- [x]` di GitHub).
4. **Eksekusi Otomatis**:
   ```bash
   bun run task:checklist --jira <JIRA_KEY> --gh <GITHUB_ISSUE_NUMBER> --done --comment-file <WALKTHROUGH_PATH>
   # atau
   bun run task:checklist --jira <JIRA_KEY> --gh <GITHUB_ISSUE_NUMBER>
   ```
