# Publish AEGIS from Windows

The target is [Gargi00-cyber/AEGIS](https://github.com/Gargi00-cyber/AEGIS). It was empty when checked. This guide assumes the repository is still empty and you have write permission. Do not overwrite an existing repository. If you added files on GitHub since then, clone it into a fresh directory and review the differences first.

## First push

Extract the new ZIP to its own directory, separate from older milestones. Open the folder containing package.json in VS Code. Run the following one line at a time in PowerShell. Stop if a command fails. Use your own Git identity for the commit. If Git asks for it, set user.name and user.email for this repository with your GitHub name and verified or GitHub-provided private email.

```powershell
git init -b main
git remote add origin https://github.com/Gargi00-cyber/AEGIS.git
git add .env.example SUPABASE.md supabase .github .gitattributes .gitignore app assets docs samples tests FIELD-GUIDE.md README.md PUBLISH.md package.json package-lock.json next.config.mjs offline.mjs postcss.config.mjs tsconfig.json
git diff --cached --stat
```

Review the filenames. Exclude personal evidence, tokens, credential files, local builds and dependencies. Then publish the reviewed changes.

```powershell
git commit -m "Build AEGIS local reviews, practice lab and CVE advisory lookup"
git push -u origin main
```

Complete GitHub authentication through the browser if prompted. Never paste credentials into chat. Do not force push. If workflow permissions are denied, sign in with a Git client authorized to publish workflows. Check the Code tab for the README, then the Actions tab for Checks. The badge reflects GitHub's run after upload.

## Interactive demo

In the repository choose Settings → Pages → Build and deployment → Deploy from a branch. Select main and /docs and save. Confirm that you want to share this static version publicly first. Use the URL GitHub displays after deployment. The expected address is https://gargi00-cyber.github.io/AEGIS/ if you use the default github.io domain. Only the static local features run on Pages.

To publish the full Next.js app later, import the GitHub repository on a Next.js-capable host, use the repository root and the Next.js preset, and leave output directory automatic. Do not publish the docs directory as the full app. Before sharing a server publicly, add persistent rate limiting and review provider quotas and privacy. The current public advisory endpoint is intended for local development.

## Make the portfolio easy to explore

- Edit the About section. Suggested text — Local evidence review for files, email headers and URLs, with 15 practice examples and an optional NVD lookup.
- Add the verified Pages URL to Website. Suggested topics include digital-forensics, cybersecurity, nextjs, typescript, and incident-response.
- On your profile choose Customize your pins, select AEGIS and save.
- The README includes a screenshot tour, a guided investigation, a diagram and links to examples. The bug report form and pull request checklist are under .github.
- If you want a profile introduction, create a separate public repository named Gargi00-cyber and place a README.md there. Keep the AEGIS project in its own repository.

[GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Pin a repository](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/pinning-items-to-your-profile)
