# BaiOS — Nicole Bai's portfolio

A portfolio that works like a tiny operating system, with two editions:

- **Desktop edition** (laptops, desktops, tablets): boot screen → lock screen → a desktop with a menu bar, draggable/resizable windows, desktop icons and a dock.
- **Phone edition** (phones and windows ≤ 740px wide): lock screen → home screen with widgets and a dock; apps open full-screen and stack like a native app.

The **Terminal** is the centerpiece in both: a zsh-flavoured shell with a virtual file system, history, tab completion, clickable commands, themes and a built-in `mail` command.

No frameworks and no build step: plain HTML, CSS and JavaScript modules.

## Run it locally

ES modules need a web server (opening `index.html` from disk won't work):

```bash
cd portfolio-os
python3 -m http.server 4173      # or: npx serve .
```

Then open http://localhost:4173.

Useful URL options:

| URL | What it does |
| --- | --- |
| `?view=mobile` | Force the phone edition (shown in a device frame on wide screens) |
| `?view=desktop` | Force the desktop edition |
| `?boot=0` | Skip the boot and lock screens |

The boot and lock screens show once per browser session. Use the logo menu → **Restart…** to see them again.

## Edit the content

Everything personal is in **`js/content.js`**: name, bio, links, skills, experience, education and projects. Every app (windows, phone screens and the terminal) reads from it.

- `links.linkedin` / `links.resume`: the LinkedIn/Résumé icons and commands appear automatically when these are set. The résumé is `assets/Nicole-Bai-Resume.pdf`; replace that file to update it.
- `avatar`: empty uses the pixel-art avatar (drawn in `js/icons.js`); set it to an image path like `assets/me.jpg` to use a photo.
- `skills`, `coursework`, `certifications`, `hackathons`: shown in the Skills and Experience apps and the `skills`, `courses`, `certs` and `education` commands.
- Projects: `live: ''` marks a demo as offline (the card then says "Source" and links to GitHub).
- Project screenshots live in `assets/projects/`.

## Terminal commands

`help`, `about`, `projects [name]`, `experience`, `education`, `skills`, `courses`, `certs`, `contact`, `mail`, `github`, `linkedin`, `ls`, `cd`, `cat`, `tree`, `pwd`, `open <app|project|file|url>`, `neofetch`, `theme [lavender|matrix|amber|paper]`, `history`, `date`, `echo`, `whoami`, `clear`, `exit`, plus a few easter eggs (`sudo hire nicole`, `rm -rf /`, `vim`, `coffee`).

## Deploy (GitHub Pages)

Live at **https://baibai27.github.io**, served by GitHub Pages from this repo (`baibai27/baibai27.github.io`).

Every push to `main` deploys automatically through `.github/workflows/pages.yml`: it checks the JavaScript for syntax errors, then publishes the folder. A deploy takes about a minute; watch it in the repo's **Actions** tab. To re-deploy without changes, open Actions → "Deploy to GitHub Pages" → **Run workflow**.

To update the site:

```bash
# edit files (usually js/content.js), preview locally, then:
git add -A
git commit -m "Describe the change"
git push
```

Small text edits can also be made on github.com: open `js/content.js`, click the pencil icon, and commit. That deploys too.

Notes:

- The social preview image URL in `index.html` (`og:image`) is absolute. Update it if you move to a custom domain.
- To use a custom domain, add it under the repo's Settings → Pages, then update `og:image` and `og:url`.

## Contact form

Messages from the Mail app and the terminal's `mail` command are sent through [Web3Forms](https://web3forms.com) to the inbox the access key was created with (key in `js/content.js` → `site.mail`). The key is meant to be public. There's no email account connected, so nothing expires.

- If sending fails, visitors see a short reason plus a pre-filled "open in your email app" link, and the browser console shows the service's exact reply (`[mail] Web3Forms …`).
- The free plan covers about 250 messages a month; the Web3Forms dashboard shows recent submissions.
- A hidden "spam trap" field in the Mail form catches simple bots.

## Files

```
index.html          entry page (+ fallback text for no-JS / crawlers)
js/main.js          picks desktop vs phone edition
js/content.js       ← all personal content
js/terminal.js      the terminal (commands, file system, mail flow)
js/apps.js          GUI apps: Projects, Browser, About, Experience, Skills, Mail, About BaiOS
js/desktop.js       window manager, menu bar, dock, boot + lock
js/mobile.js        home screen, app sheets, boot + lock
js/icons.js         original SVG icon set
js/mail.js          contact-form sender (Web3Forms)
css/                base, terminal, apps, desktop, mobile
assets/             favicon, social image, project screenshots
capybunny/          live demo of CapyBunny Cursor (one self-contained page)
```
