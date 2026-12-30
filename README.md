# BriefReady · Team Gaud

[Open the working website](https://briefready-gaud-htf26.usefulleaf128.chatgpt.site)
HackTheFuture / Round 2. A single-message English brief editor for freelancers. Open index.html directly in a modern browser. No install, server, API key or account. The live build is hosted on ChatGPT Sites. Tests run with node test.cjs.

## Scope and authorship
Nitin is the solo entrant. CodePulse 48 is the group name. ChatGPT and Codex generated the implementation, examples, tests and report and assisted planning. An earlier private exploratory prototype existed before Round 2. It is excluded here. This is a fresh implementation of the Round 1 plan. The development log records the actual AI-assisted commits. Participant activities must be reported separately by the entrant.

## Demo
Start with Examples > Conflicting dates. Inspect the website task, payment exclusion, content handoff and the two uncertain launch dates. Click a quote to select it. Open Questions, record a reply, check the copied list, then open Draft brief to edit the launch field. The reply remains separate. Save the text before closing.

## Architecture
- index.html and style.css provide a responsive single page with native controls and status text.
- engine.js exposes analyse(message) and compose(rows). The first returns exact positions, literal quotes, labels and task flags. The second creates a working draft, a deduplicated checklist and ordered questions.
- view.js keeps the source and user edits separate. A new review replaces the old draft only after a warning when dirty. Manually recorded answers are distinct from extracted evidence.
- test.cjs is a Node.js script. TEST-RESULTS.txt is the recorded synthetic run. No package installation required.
- Browser QA checked the conflict example, edited checklist copy, reply exclusion from copied questions, reply inclusion in copied brief and reset confirmation. No external users took part.

## Limits and privacy
English vocabulary and date heuristics are finite. Long compound sentences, relative dates, unknown vocabulary, conversation history and context-dependent exceptions need human checking. No analytics, model requests or app database. Processing happens in tab memory. The browser clipboard, files you save and the hosting provider's normal page access logs are outside that memory.

## Development history
The browser upload is a snapshot. HISTORY.txt lists the six original development commits. Download BriefReady.bundle and run `git clone -b main BriefReady.bundle BriefReady-history` followed by `git -C BriefReady-history log --oneline` to inspect them. The bundle is optional for running the website.
