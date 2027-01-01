# How to apply Website Design Studio

[Open the interactive setup guide and copy prompts](https://antrralpandey.github.io/website-design-studio/apply.html) · [Build a brief for your industry](https://antrralpandey.github.io/website-design-studio/brief.html) · [View the test evidence](examples/verification.md)

## Step 1 · Pick one setup method

### Chat or phone

Download the [single Markdown file](https://raw.githubusercontent.com/antrralpandey/website-design-studio/main/website-design-studio.md), attach it to a compatible agent and paste the project prompt in step 2. Ask the agent to read the attached guide before beginning. This method gives the current chat the instructions. A new chat may need the file again.

### Let your coding agent install it

Open your target project and paste this prompt.

```text
Install the website-design-studio skill from
https://github.com/antrralpandey/website-design-studio in this project.
Inspect the skill first and use the method supported by this agent.
Keep the references, scripts and agents folders together. Preserve other skills.
Verify discovery, report the path and show me how to invoke the skill.
If installation is unavailable, explain how to use the single Markdown guide.
```

### Terminal

Use Node.js 22.20 or newer and the [Skills CLI](https://github.com/vercel-labs/skills). Run this in your target project, review the source and select the agent if prompted.

```sh
npx skills add antrralpandey/website-design-studio --skill website-design-studio
npx skills list
```

Look for `website-design-studio`. Reload the agent if it discovers skills only on startup. For manual installation, download the repository ZIP and copy [this complete folder](skills/website-design-studio) into the supported skills directory. A project using the shared convention should have `.agents/skills/website-design-studio/SKILL.md`.

## Step 2 · Ask for a real outcome

Give your agent the business, target customer, primary action, languages, supplied assets and constraints. Use one of these starting points.

### Storefront · Hinglish

```text
Website Design Studio use karke Anjali naam ki fictional saree shop ki
mobile-first product page banao. Model, drape aur border ki alag images do.
3D pallu par folds aur tassels dikhana. Slider se angle, zoom aur golden
hour lighting change kar saku. 3D band ho toh stills dikhana.
Base price ₹8,400 aur fall & pico ₹350 extra hai. Bag ka total update karo.
Last piece sold ho jaaye toh bag se unavailable item hatao aur reason dikhao.
Phone aur desktop par screenshot aur interaction test do. Keep it local.
```

[View the product page](https://antrralpandey.github.io/website-design-studio/textile.html) · [Inspect the 3D pallu](docs/proof/silk.jpg) · [See the mobile result](docs/proof/bag.jpg)

### Product viewer · Three.js

```text
Use Website Design Studio. Build a responsive table lamp page with three
finishes, labelled camera angles and a light switch. Start with a poster.
Show reflections on the enamel, warm spill over wood and a knurled dial.
Let me zoom the camera and compare the desk with the lamp on and off.
Load Three.js only on request. Preserve touch scroll and give keyboard users
a reset and exit. Test WebGL failure and reduced motion. Show the controls
in use and list the browsers you actually tested. Keep the project local.
```

[Inspect the lamp](https://antrralpandey.github.io/website-design-studio/index.html) · [View the diffuser](docs/proof/diffuser.jpg)

### Architecture · Scroll walkthrough

```text
Use Website Design Studio. Make a fictional courtyard house with a four-stop
Three.js walkthrough. Move from the entrance to a shaded court, a pool and
a circular view of hills. Use a reflective pool and warm slatted shadows.
Add 24, 35 and 50 mm lenses. Check the camera path against the structure.
Include a numbered plan, four stills and direct touch controls. Show a
forward and reverse scroll test. Keep it local.
```

[Try the camera route](https://antrralpandey.github.io/website-design-studio/courtyard.html) · [See the pool](docs/proof/pool.jpg) · [See the last frame](docs/proof/hills.jpg)

### Local application · Server validation

```text
Use Website Design Studio to build a local tile supplier quote form using
two fictional products packed in sets of four or six. Reject incorrect
quantities on the server. Store valid requests in SQLite and prove that
repeating the same request returns the same ID. Keep all records local.
```

[See the replayed request](docs/proof/quote.jpg) · [Read the server and form](examples/quote)

## Step 3 · Ask for proof

```text
Run the project and show what works. Test the main visitor action,
one meaningful failure and recovery, keyboard use, phone and laptop
layouts and the static fallback. Include screenshots, commands and observed
results. Identify mock data, missing integrations and checks not performed.
```

These are reusable prompts for similar builds. The screenshots come from the code in this repository. Model output can vary. See [13 more examples](examples/briefs.md) and [verification details](examples/verification.md).
