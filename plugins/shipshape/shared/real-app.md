# The last check: the real app

Tests prove what they test. The last proof that nothing broke is the app itself, used the way a
person uses it. So when the changes are done and the checks pass, **offer this, once, in one
plain question**, and do it only if they say yes:

> Everything passes. Do you want me to run the app locally and go through the affected screens in
> Chrome to confirm nothing is broken? I'll fix anything I find.

If they already asked for it up front ("…and test it in the browser"), don't ask again; do it.
Skip the offer when nothing a user could notice was changed (an audit alone, a deleted unused
file), and say that tests were the check.

## Doing it

1. **What to check.** From the changes, list the places a user would see them: each page, form,
   export, email, command or endpoint that goes through code you touched, plus one or two main
   flows of the app as a smoke test. Tell them the list in a line or two.
2. **Run the app the way the project runs it** (its dev command from the manifest, README or
   instructions), on its own local settings. Never against production data, a production
   database or live third-party services: if the local setup points at any of those, stop and
   say so. Don't sign up for or switch on anything paid. If it needs secrets or a login you don't
   have, ask for exactly that; don't go looking for credentials.
3. **Use a real browser** through whatever this session has: the Chrome extension or the built-in
   browser if connected, otherwise a browser automation tool the project already uses (its own
   Playwright or Cypress setup). If none is available, say so and offer the next best thing:
   requests against the running app, and a list of what they should click themselves.
4. **Go through each place** as a user would: load it, fill and submit the forms with ordinary
   and awkward values (the ones the changed code handles: a quoted comma, a long name, an empty
   field), follow the result to where it shows up. For a list that was paginated, first create
   enough records in the local database to fill several pages, then look at the first, a middle
   and the last page, and filter and sort. Watch the browser console and the server's
   output for errors and warnings that weren't there before. Compare what you see with how it
   behaved before the change where that matters (exports, formatted dates and money, validation
   messages).
5. **Something is broken:** find out whether your change caused it (check against the baseline,
   or the same step on the code before your change). If it did, fix it under the same rules as
   every other change (pin, change, prove, review), then repeat that part of the walk-through.
   If it was already broken, don't fix it silently: report it.
6. **Not a web app:** do the equivalent. Run the commands of a CLI with real arguments, call the
   endpoints of an API, launch a desktop or mobile app with the tools the project uses and the
   session has. The principle is the same: the real thing, used for real.
7. **Leave it as you found it.** Stop every server and process you started, and only those.
   Delete test records you created where the app lets you, and any temporary files. Don't close
   the person's own browser windows or tabs.

## Reporting

A short list: each place checked and what you did there, what was found and fixed, anything
already broken that you left, and anything you could not check and why. No claim of "works"
for a place you didn't actually open.
