# SonarQube QC Agent Rules for OEE Graphene Backend

This document contains rules and instructions for all AI agents working on this codebase to ensure code quality conforms to SonarQube standards and passes all Quality Gate checks.

---

## 1. Exception & Error Handling Rules
* **Always handle or pass caught exceptions:** 
  Do not write catch blocks that swallow or ignore the caught `error` variable.
  * *Incorrect:*
    ```javascript
    try { ... } catch (error) { throw new Error("Something failed"); }
    ```
  * *Correct (passing original error as cause):*
    ```javascript
    try { ... } catch (error) { 
      throw new Error("Something failed", { cause: error }); 
    }
    ```
  * *Correct (passing original error inside custom cause object):*
    ```javascript
    try { ... } catch (error) { 
      throw new Error("Something failed", { cause: { name: "CustomError", originalError: error } }); 
    }
    ```

---

## 2. Code & Cognitive Complexity Rules
* **Max Cognitive Complexity is 15:**
  Keep helper functions focused. If a function contains multiple `if-else`, loops, nullish coalescing `??` operators, or ternary operators, **extract them into helper functions**.
  * *Incorrect (complex inline parsing in a logger or router):*
    ```javascript
    printf((info) => {
      let str = '';
      if (info.val) {
        str = typeof info.val === 'object' ? JSON.stringify(info.val) : String(info.val);
      }
      // repeated for 4-5 properties...
    })
    ```
  * *Correct (delegated to a helper function):*
    ```javascript
    function formatLogValue(val) {
      if (val === undefined || val === null) return '';
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }
    ```

---

## 3. Regular Expression Rules
* **Use `RegExp.exec()` for single matching:**
  Prefer `/regex/.exec(str)` over `str.match(/regex/)` when parsing single occurrences or extracting groups. It is faster, more readable, and compliant with SonarQube regex rules.
  * *Incorrect:*
    ```javascript
    const match = stdout.match(/"Serial"\s*=\s*"([^"]+)"/);
    ```
  * *Correct:*
    ```javascript
    const match = /"Serial"\s*=\s*"([^"]+)"/.exec(stdout);
    ```

---

## 4. Stringification & Type Coercion Rules
* **Avoid implicit string interpolation of potential objects:**
  When interpolating variables into template literals (like logs or error messages), verify that the variable is a primitive. Do not perform nullish coalescing `??` on potential objects inside string interpolation if they can evaluate to an object.
  * *Incorrect:*
    ```javascript
    return `[${timestamp ?? ''}] ${message}`
    ```
  * *Correct:*
    ```javascript
    const strTimestamp = typeof timestamp === 'object' ? JSON.stringify(timestamp) : String(timestamp ?? '');
    return `[${strTimestamp}] ${message}`
    ```

---

## 5. Constant Nullishness & Nullish Coalescing Rules (Sonar S6638 / S2589)
* **Never use `??` on expressions that cannot evaluate to `null` or `undefined`:**
  Functions like `Number(...)`, `Boolean(...)`, `String(...)`, `parseInt(...)`, template literals, array literals `[]`, and object literals `{}` **never return nullish values**. Using `??` on their result causes dead code and runtime logic bugs.
  * *Incorrect (Number conversion returns NaN, ?? is never evaluated):*
    ```typescript
    port: Number(process.env.DB_PORT) ?? 5432,
    ```
  * *Correct (Nullish fallback placed INSIDE the Number conversion):*
    ```typescript
    port: Number(process.env.DB_PORT ?? 5432),
    ```
  * *Incorrect (Boolean conversion returns true/false, never nullish):*
    ```typescript
    isActive: Boolean(flag) ?? true,
    ```
  * *Correct:*
    ```typescript
    isActive: flag !== undefined ? Boolean(flag) : true,
    ```

---

## 6. Strict Equality & Control Flow Rules (Sonar S1440, S1066, S3358)
* **Always use strict equality (`===` / `!==`):**
  Never use loose comparison (`==` or `!=`), except exclusively for `x == null` (which checks both `null` and `undefined`).
* **No nested ternary operators (Sonar S3358):**
  Never write `condition1 ? val1 : condition2 ? val2 : val3`. Extract nested conditions into clear `if-else` blocks or dedicated helper functions.
* **Merge collapsible `if` statements (Sonar S1066):**
  * *Incorrect:*
    ```typescript
    if (user) {
      if (user.isActive) { ... }
    }
    ```
  * *Correct:*
    ```typescript
    if (user && user.isActive) { ... }
    // or optional chaining:
    if (user?.isActive) { ... }
    ```

---

## 7. Async & Promise Safety (Sonar S6544, S3735)
* **Never leave unhandled or dangling Promises:**
  Always `await`, `return`, or attach `.catch()` to promises.
  * *Incorrect:*
    ```typescript
    sendNotification(payload); // floating promise
    ```
  * *Correct:*
    ```typescript
    await sendNotification(payload);
    // or if fire-and-forget is intended, catch explicitly:
    void sendNotification(payload).catch((err) => logger.error('Notification failed', { error: err }));
    ```

---

## 8. Clean Code & DRY Rules (Sonar S1481, S1128, S1192)
* **No unused variables or unused imports (Sonar S1481, S1128):**
  Remove all dead imports, unused function parameters (prefix with `_` if required by signature), and unused local variables before committing.
* **Extract duplicated string literals (Sonar S1192):**
  Any string literal repeated 3 or more times (e.g. status strings, error codes, event names) must be defined as a constant or enum.

---

## 9. Verification & Sonar Quality Gate Workflow (MANDATORY BEFORE REPORTING DONE)
Before marking any task as complete or requesting approval:
1. **Run test suite:** Run `bun test` and ensure all tests pass (0 failures).
2. **Run Sonar Scan:** Run `bun run sonar` (or `npm run sonar`).
3. **Verify SonarQube Quality Gate:**
   - Ensure the scan completes with Exit Code 0 and no Axios 401 or upload errors.
   - Access the SonarQube dashboard URL printed in the output (e.g. `https://sonarqube.ravelware.co.id/dashboard?id=oee-graphene-api`).
   - Confirm **Quality Gate: PASSED** with 0 new Bugs, 0 Vulnerabilities, 0 Security Hotspots, and minimal Code Smells.
   - If any new issues are detected by SonarQube, **fix them immediately** and re-run `bun run sonar` before proceeding.

---

## 10. GitHub Issue, Milestone & Branching Workflow (MANDATORY BEFORE CODING)
Before beginning any implementation or modifying any code for features/refactoring:
1. **Create Feature Branch**:
   - Always create and checkout a dedicated feature branch from `dev` named `feature/<feature-name>` (e.g. `feature/super-admin-delete`).
   - Do NOT work or commit directly on `dev`.
2. **Create GitHub Milestone & Set Due Date**:
   - Create a GitHub Milestone for the request/feature if it does not exist.
   - Set the Milestone description to explicitly instruct the development team to work on `feature/<feature-name>` created from `dev`.
   - Set the `due_on` date if specified.
3. **Create GitHub Issues & Include Branching Instructions**:
   - Create GitHub Issues in the repository. The issue title should be descriptive, and the issue body/description MUST follow this exact format:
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
   - Use the `GITHUB_PAT` configured in the `.env` file for authentication.
   - Link each issue to the created GitHub Milestone.
4. **Assign Labels & Assignees**:
   - Berikan minimal 2-3 label relevan pada issue: tipe task (`enhancement`, `bug`, `documentation`) dan domain task (`api`, `ui`, `integration`, `development`).
   - Assign issue ke developer yang mengerjakan (misal `ravelwareFahmi`).
5. **Link to GitHub Project**:
   - Link the created GitHub Issue to the GitHub Project board specified by `GITHUB_PROJECT` in `.env`.
   - Update the project item status to **"In progress"** on the Kanban board so it displays correctly.
   - Set project item metadata: `Size` (e.g. `M`) dan `Start date`.
6. **Confirm to User**: Inform the user of the created issue link, milestone link, labels, feature branch name, and project status before proceeding.
7. **Status Transition Rule (CRITICAL)**:
   - **DILARANG** mengubah status Jira / GitHub Project ke **"In Review"** atau **"Done"** sebelum kode selesai di-commit dan **berhasil di-push** ke remote repository (`origin/<feature-branch>`).
   - Selama pengerjaan dan sebelum push ke remote dilakukan, status task **wajib tetap "In progress"**.

---

## 11. Post-PR Approval & Task Completion Workflow (MANDATORY UPON PR APPROVAL / MERGE)
Setiap kali Pull Request (PR) selesai di-approve atau di-merge ke branch `dev`:
1. **Update Status Jira ke "Done"**:
   - AI Agent **WAJIB memperbarui status tiket Jira terkait menjadi "Done"**.
   - Pastikan juga item di GitHub Project Board berubah menjadi **"Done"**.
2. **Kirim Komentar Walkthrough di Jira**:
   - AI Agent **WAJIB mem-posting komentar Walkthrough teknis** pada tiket Jira terkait.
   - Komentar harus mencakup:
     - Ringkasan fitur dan deliverables teknis yang selesai dibuat.
     - Hasil pengujian (*automated tests* & *manual verification*).
     - Referensi Pull Request dan tautan GitHub Issue.
3. **Centang Seluruh Action Items (Checklist)**:
   - AI Agent **WAJIB mencentang seluruh action items** pada deskripsi Jira Issue (`* [x]`) dan GitHub Issue (`- [x]`).
   - DILARANG membiarkan action item tidak tercentang saat fitur/kode sudah selesai diuji dan disetujui.
4. **Automated Helper Command**:
   - AI Agent dapat langsung mengeksekusi script sinkronisasi otomatis bawaan:
     ```bash
     bun run task:checklist --jira <JIRA_KEY> --gh <GITHUB_ISSUE_NUMBER> --done --comment-file <WALKTHROUGH_PATH>
     # atau
     bun run task:checklist --jira <JIRA_KEY> --gh <GITHUB_ISSUE_NUMBER>
     ```
   - Script ini otomatis membaca kredensial dari `.env` dan memastikan seluruh checklist, status Done, serta komentar di Jira ter-update.
5. **Syarat Mutlak Status "Done"**:
   - Pengubahan status tiket menjadi **"Done"** hanya boleh dilakukan setelah seluruh action items di Jira dan GitHub Issue terverifikasi 100% tercentang (`[x]`) dan komentar walkthrough berhasil di-posting.
