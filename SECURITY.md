# Source security

On 19 November 2026, injected remote-code loaders were removed from both branches and their reachable histories. The cleanup preserves frontend UI changes. The removed execution paths were an extensionless root `init` script, injected PostCSS configuration, and npm commands that launched the loader.

After this history rewrite, preserve any uncommitted work separately and make a fresh clone. Copy/review legitimate application edits rather than merging old branch histories back into this repository.

Before installing dependencies or starting the application, run the standalone check:

```sh
python3 scripts/security_check.py --history
```

The check reads Git blobs without importing project code. It reports suspicious encoded literals, hidden code padding, dynamic JavaScript execution, child-process calls, the removed startup loader, npm lifecycle hooks requiring review, and automatic editor tasks. CI runs the same check on pushes and pull requests without installing npm dependencies or executing the application. Intentional code that triggers a finding needs review; do not add a blanket exclusion to make a loader pass.

The check is a regression detector, not an antivirus or a complete dependency audit. Repository branch protections must require the check if maintainers want it enforced before merging; a workflow alone does not prevent direct pushes or changes to the workflow itself.

Repository cleanup does not clean a computer that already executed a malicious revision. Investigate affected workstations, Git/editor/push automation and exposed credentials from a trusted environment before continuing development. Duplicate clean/infected commits do not by themselves establish who intentionally inserted the code.
