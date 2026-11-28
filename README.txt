PRATHYUSH N PORTFOLIO
======================

Files:
- index.html : website content
- style.css  : dark black / purple / blue design and responsive layout
- script.js  : mobile menu, footer year, contact form

Upload to GitHub Pages:
1. Create a new repository on github.com (e.g. "portfolio").
2. Click "Add file" > "Upload files", drag in index.html, style.css, script.js and README.txt, then Commit.
3. Go to Settings > Pages. Under "Build and deployment", set Source to "Deploy from a branch",
   choose branch "main" and folder "/ (root)", then Save.
4. After a minute your site is live at https://YOUR-USERNAME.github.io/portfolio/

Visitor analytics (optional, free):
- The private dashboard from the Claude version needs Claude's hosting, so it is not part of this zip.
- For traffic, add Plausible, Google Analytics or GoatCounter by pasting their script tag
  before </head> in index.html.

Receive contact messages directly (optional):
- By default the form opens the visitor's email app.
- To get messages in your inbox, create a free form at formspree.io, then in index.html change
  <form id="cf"> to <form id="cf" action="https://formspree.io/f/YOUR_ID" method="POST">
  and delete the form block in script.js.

Update email or LinkedIn: edit the links in the Contact section of index.html.
