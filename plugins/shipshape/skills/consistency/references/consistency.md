# Finding inconsistent interface behaviour

Two screens are inconsistent when **a person doing the same kind of thing gets a different
interaction for no reason they could name**. The code may be completely different in the two
places, or identical components configured differently; what counts is what the person meets.

## Taking the inventory

Start from the routes and pages, so no screen is missed, then go through the components each
uses. For every kind of interaction below, note each place it happens, with `file:line`, and how
it behaves. A table per kind (place, behaviour) makes the majority and the outliers obvious, and
it is the evidence the sceptic re-checks.

Searching finds the places; reading says how each behaves:

```bash
rg -n --glob '!**/{node_modules,vendor,dist,build,.git}/**' \
  -e 'confirm\(|alert\(' -e '(?i)<(dialog|modal|drawer|sheet|popover)' -e '(?i)(dialog|modal|drawer)' \
  -e '(?i)toast|snackbar|notify|flash' -e '(?i)<form|onSubmit|@submit|handleSubmit' \
  -e '(?i)(delete|remove|archive|destroy)' -e '(?i)(spinner|skeleton|loading)' <ui paths>
```

## What to compare

**Confirming and undoing**
- Before something destructive: a dialog, an inline "are you sure", typing the name, an undo
  afterwards, or nothing. The same kind of action should get the same protection.
- What the confirmation says and what its buttons are called.

**Dialogs and overlays**
- What opens as a dialog, a side panel, a new page or in place, for the same kind of task.
- How it closes: Escape, a click outside, the X, Cancel; whether it warns about unsaved changes.
- Where the buttons are, which side the main one is on, which one is highlighted, what Enter does.
- Where focus goes on opening and after closing.

**Forms**
- When validation speaks (while typing, on leaving a field, on submit) and where errors appear
  (under the field, at the top, in a message that disappears).
- How required and optional fields are marked.
- Saving: a Save button, saving as you type, saving on leaving the field; whether leaving with
  unsaved changes asks.
- While submitting: is the button disabled, does it show progress, can it be sent twice.
- After success: where the person lands, and what tells them it worked.

**Create, edit, delete**
- Is a new thing made in a dialog, on its own page or in the list; is editing done in place, in a
  dialog or on a page. The same for comparable things (people, projects, companies).
- What happens to the list afterwards: updated at once, after a reload, with a highlight.

**Feedback**
- Success and failure: a passing message, a banner, text beside the control, nothing. Where on
  the screen, how long, can it be dismissed.
- Errors from the server: the same shape and tone everywhere, or raw messages in some places.

**Waiting and nothing**
- Loading: a spinner, a skeleton, greyed-out content, or a blank screen.
- Empty states: an explanation with a next step, a bare "No results", or an empty table.
- Failure to load: a message with "try again", or a screen that stays empty.

**Lists and tables**
- Row actions: buttons in the row, a menu, on hover only, on the detail page only.
- Selecting several, sorting, filtering, searching (as you type or on Enter), and how more is
  loaded (pages, load more, endless scroll).
- What clicking a row does.

**Navigation**
- Getting back: a back link, breadcrumbs, the browser's button only. What "Cancel" returns to.
- Tabs or a side menu for sections of the same kind.
- Links that look like buttons and buttons that act like links; what opens in a new tab.

**Words and formats**
- One thing with several names (Company, Organisation, Workspace, Team), in labels, messages and
  e-mails.
- Verbs for the same act (Delete, Remove; Save, Update, Apply; Cancel, Close, Dismiss).
- Capitalisation of buttons and headings; punctuation of messages.
- Dates, times, numbers and money: the same format for the same kind of value; relative ("2 hours
  ago") against absolute, and where each is used.

**Meaning carried by look**
- The same action with different icons, or one icon meaning different things.
- Destructive actions styled as dangerous in some places and as ordinary buttons in others.
- The main action of a screen marked as such everywhere, or sometimes one of several equals.

**Keyboard and assistive use**, where the difference changes how something is operated: Enter
submits here and not there, one dialog traps focus and another doesn't, one control has a label
and its twin doesn't.

This is not a visual design review. Spacing, colour and typography belong here only when they
change what something *means* to the person (a delete button that doesn't look like one).

## Finding the house way

1. **A stated rule wins**: a design system's guidance, the component library's documented
   pattern, UI rules in the project's own instructions. Cite where it is written. A shared
   component's own defaults and the comment describing them count as a stated rule: a screen
   that overrides a default without saying why is the outlier.
2. **Otherwise the clear majority**: the way most places do it, especially the most used screens.
   Give the count ("9 of 11 delete actions ask in a dialog"). With few instances a bare majority
   isn't clear: 2 of 3 is a house way only when something else supports it (the shared
   component's default, the most used screens); otherwise treat it as undecided.
3. **Otherwise there is none.** Two ways used about equally, or three ways with no leader: the
   finding is that the product hasn't decided, and its open question is which to adopt. Describe
   each way and where it is used. Don't choose.

A shared component used differently is still inconsistent: the same `Dialog` closing on a click
outside in one place and not in another is exactly the thing to find. Read the props.

## Differences that have a reason

Before reporting an outlier, look for why it differs: a comment, the history of the file, what
the action actually does.

- **A different risk.** Typing the name to delete a whole company, a plain confirmation to remove
  a tag, undo for archiving: graded protection is a design, not an inconsistency. The same act
  with two levels of protection is.
- **A different kind of task.** A long form on a page and a two-field form in a dialog.
- **A different audience or surface**: the public site against the signed-in app, an admin tool,
  mobile against desktop, an embedded third-party screen (a payment form) the project can't shape.
- **A platform convention** the screen follows on purpose.
- **An area being replaced.** If part of the product is plainly older and something says it is on
  its way out, ask rather than report each difference.

One instance alone is never an inconsistency: there has to be a second place doing the same kind
of thing.

## What is not a finding

- A preference for one pattern over another. If every screen does it the same way, there is
  nothing to report, however you'd have designed it. (A house way that is plainly broken for
  keyboard or screen-reader users goes under "Also noticed", once.)
- Differences with a reason, as above.
- Tiny visual differences with no effect on meaning or operation.
- Marketing pages against the app.
- Third-party embedded interfaces.

## Ranking

These map, in order, onto the four ranks of the report (`shared/report.md`); the first counts as
urgent, and so does the second when the difference makes people do the wrong thing today.

1. **Unsafe**: destructive actions protected in some places and not in others; unsaved work lost
   silently on some screens.
2. **Core tasks**: the things people do every day done in two ways.
3. **Words and formats**: one thing with several names, the same value shown in different forms.
4. **Polish**: loading and empty states, icon and emphasis differences.

## Applying a finding safely

For `/shipshape:fix`, and worth stating in each finding's "what changes for callers":

- **Change the outliers to the house way through shared code**: the component or helper most
  places already use. If the behaviour lives in each screen separately, put it in one place
  first; otherwise the next screen will differ again.
- **People are used to the outlier too.** Say plainly what will behave differently for them, and
  prefer the change that adds safety or keeps work over the one that removes a step.
- **Don't redesign on the way.** Bring the outlier to the house way as it is; improving the house
  way is a separate decision for the owner.
- **Wording changes** go through the project's translation files, in every language it has, and
  through e-mails and documentation that use the old word.
- **Look at it.** This is the audit where the real app matters most: open each changed screen and
  do the action, with the keyboard as well as the mouse.
