---
name: lobehub-skills-marketplace
description: Search, inspect, and install agent skills from the LobeHub Skills Marketplace using the lhm (@lobehub/market-cli) CLI tool. Use when discovering or adding new skills to the workspace or global agent environment.
---

# LobeHub Skills Marketplace (`lhm`)

This machine is registered with the LobeHub Skills Marketplace (`@lobehub/market-cli`).

## Quick Commands

### 1. Search for Skills
```bash
lhm skills search --q "<keyword>" --sort installCount --order desc --page-size 10
```

### 2. Inspect a Skill
```bash
lhm skills view <identifier>
```

### 3. Install a Skill into Workspace (`.agents/skills`)
```bash
lhm skills install <identifier>
```

### 4. Install a Skill Globally (`~/.agents/skills`)
```bash
lhm skills install -g <identifier>
```

### 5. Re-register Device Credentials (if needed)
```bash
lhm register --name "card-promo-agent" --source "gemini-cli"
```
