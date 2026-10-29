# Accessibility Demo Site

A deliberately inaccessible CRM ("Synergise") built with React, Vite and
`carbon-react`, used to practise finding and fixing accessibility issues.

Run it with `npm install && npm run dev`.

## Responsive navigation

[LeftNav](src/components/layout/left-nav/LeftNav.tsx) shows a 320px-wide menu at
viewport widths of 768px and above, and a 64px-wide icon-only menu below 768px.

The reusable [useMediaQuery](src/hooks/useMediaQuery.ts) hook accepts a CSS
media query and returns whether it currently matches:

```tsx
const isExpanded = useMediaQuery("(min-width: 768px)");
```

It updates when the query's match changes, resubscribes when the query changes,
and removes its listener on unmount. During server rendering and initial
hydration it returns `false`.

## Accessibility failures to find

Every intentional failure is marked in the source with an `A11Y-FAIL (x.x.x …)`
comment — search for `A11Y-FAIL` to locate them.

### Global and layout

| Location                                                     | WCAG                                               | Level | Failure                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------- | ----- | ----------------------------------------------------------------------- |
| [index.html](index.html)                                     | 3.1.1 Language of Page                             | A     | `lang` attribute removed from `<html>`.                                 |
| [index.html](index.html)                                     | 1.4.4 Resize Text                                  | AA    | Pinch-zoom disabled with `maximum-scale=1, user-scalable=no`.           |
| [index.html](index.html)                                     | 2.4.2 Page Titled                                  | A     | Generic `App` title that never changes between pages.                   |
| [src/index.css](src/index.css)                               | 2.4.7 Focus Visible                                | AA    | Focus outlines removed globally.                                        |
| [Layout.tsx](src/components/layout/Layout.tsx)               | 1.3.1 Info and Relationships / 2.4.1 Bypass Blocks | A     | `<main>` landmark replaced with a plain `div`.                          |
| [Layout.module.css](src/components/layout/Layout.module.css) | 1.4.10 Reflow                                      | AA    | Fixed `min-width: 1100px` forces horizontal scrolling at 320 CSS px.    |
| [Navbar.tsx](src/components/layout/navbar/Navbar.tsx)        | 1.1.1 Non-text Content                             | A     | Logo alt text is a filename.                                            |
| [Navbar.tsx](src/components/layout/navbar/Navbar.tsx)        | 4.1.2 Name, Role, Value / 2.4.4 Link Purpose       | A     | Help, profile and settings links are icon-only with no accessible name. |
| [LeftNav.tsx](src/components/layout/left-nav/LeftNav.tsx)    | 1.3.1 Info and Relationships                       | A     | Vertical menu items have no accessible name                             |

### Shared components

| Location                                                             | WCAG                                                   | Level | Failure                                                                         |
| -------------------------------------------------------------------- | ------------------------------------------------------ | ----- | ------------------------------------------------------------------------------- |
| [NotesPanel.tsx](src/components/notes/NotesPanel.tsx)                | 2.2.1 Timing Adjustable                                | A     | Unsaved drafts are discarded after 20 seconds with no warning or way to extend. |
| [NotesPanel.tsx](src/components/notes/NotesPanel.tsx)                | 3.3.2 Labels or Instructions / 4.1.2 Name, Role, Value | A     | Note field has a placeholder instead of a label.                                |
| [NotesPanel.tsx](src/components/notes/NotesPanel.tsx)                | 3.3.1 Error Identification                             | A     | Empty-note error shown only as a red border, with no message.                   |
| [NotesPanel.tsx](src/components/notes/NotesPanel.tsx)                | 1.3.1 Info and Relationships                           | A     | "Previous notes" heading is styled text, not a heading.                         |
| [ActivityTimeline.tsx](src/components/activity/ActivityTimeline.tsx) | 1.3.1 Info and Relationships / 4.1.2 Name, Role, Value | A     | Whole activity table wrapped in `aria-hidden="true"`.                           |
| [ActivityTimeline.tsx](src/components/activity/ActivityTimeline.tsx) | 1.3.1 Info and Relationships                           | A     | Table caption removed and column headers marked up as data cells.               |

### Contacts

| Location                                              | WCAG                                     | Level | Failure                                                                                                                          |
| ----------------------------------------------------- | ---------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------- |
| [Contacts.tsx](src/pages/contacts/Contacts.tsx)       | 2.1.1 Keyboard / 4.1.2 Name, Role, Value | A     | "Add Contact" is an SVG image inside a `div` with `tabIndex={-1}` and a click handler — not a button and not keyboard reachable. |
| [Contacts.tsx](src/pages/contacts/Contacts.tsx)       | 1.1.1 Non-text Content                   | A     | The SVG button's `aria-label` ("Carbon default button illustration") doesn't describe its purpose.                               |
| [Contacts.tsx](src/pages/contacts/Contacts.tsx)       | 1.3.1 Info and Relationships             | A     | List items are nested inside extra containers, breaking the `list`/`listitem` structure; contact names jump from h1 to h3.       |
| [Contacts.tsx](src/pages/contacts/Contacts.tsx)       | 2.4.4 Link Purpose                       | A     | Every contact has an identical "View details" link.                                                                              |
| [AddContact.tsx](src/pages/contacts/AddContact.tsx)   | 3.3.1 Error Identification               | A     | Most required fields show only an error state, with no message.                                                                  |
| [AddContact.tsx](src/pages/contacts/AddContact.tsx)   | 1.3.5 Identify Input Purpose             | AA    | Autocomplete disabled on email and phone.                                                                                        |
| [AddContact.tsx](src/pages/contacts/AddContact.tsx)   | 3.3.2 Labels or Instructions             | A     | No format guidance for the phone number.                                                                                         |
| [Contacts.tsx](src/pages/contacts/Contacts.tsx)       | 2.1.1 Keyboard                           | A     | "Add Contact" sidebar cannot be dismissed unless the internal form's Cancel button is pressed                                    |
| [ViewContact.tsx](src/pages/contacts/ViewContact.tsx) | 1.4.1 Use of Color                       | A     | Contact status shown only by an unlabelled coloured dot.                                                                         |
| [ViewContact.tsx](src/pages/contacts/ViewContact.tsx) | 1.1.1 Non-text Content                   | A     | Avatar image has meaningless alt text (`img_0042`).                                                                              |
| [ViewContact.tsx](src/pages/contacts/ViewContact.tsx) | 2.4.4 Link Purpose                       | A     | Email link text is "Click here".                                                                                                 |
| [ViewContact.tsx](src/pages/contacts/ViewContact.tsx) | 1.3.1 Info and Relationships             | A     | Heading jumps from h1 to h4.                                                                                                     |

### Companies

| Location                                               | WCAG                           | Level | Failure                                                          |
| ------------------------------------------------------ | ------------------------------ | ----- | ---------------------------------------------------------------- |
| [Companies.tsx](src/pages/companies/Companies.tsx)     | 1.3.1 Info and Relationships   | A     | Table has no caption; numeric columns are headed "#" and "£".    |
| [Companies.tsx](src/pages/companies/Companies.tsx)     | 2.1.1 Keyboard                 | A     | Rows navigate on mouse click only — no link or keyboard handler. |
| [ViewCompany.tsx](src/pages/companies/ViewCompany.tsx) | 3.2.5 Change on Request (G201) | AAA   | Website link opens a new window without warning.                 |
| [ViewCompany.tsx](src/pages/companies/ViewCompany.tsx) | 1.3.1 Info and Relationships   | A     | "Contacts" heading is styled text, not a heading.                |
| [ViewCompany.tsx](src/pages/companies/ViewCompany.tsx) | 2.4.4 Link Purpose             | A     | Every contact row has an identical "More" link.                  |
| [ViewCompany.tsx](src/pages/companies/ViewCompany.tsx) | 1.4.3 Contrast (Minimum)       | AA    | Deal stage text is pale grey on white.                           |

### Sales pipeline

| Location                                                      | WCAG                                                        | Level   | Failure                                                               |
| ------------------------------------------------------------- | ----------------------------------------------------------- | ------- | --------------------------------------------------------------------- |
| [DealCard.tsx](src/pages/pipeline/DealCard.tsx)               | 2.1.1 Keyboard / 2.5.7 Dragging Movements                   | A / AA  | Keyboard "Move to" menu removed; deals can only be moved by dragging. |
| [DealCard.tsx](src/pages/pipeline/DealCard.tsx)               | 1.4.3 Contrast (Minimum)                                    | AA      | Company name is light grey on white.                                  |
| [Pipeline.tsx](src/pages/pipeline/Pipeline.tsx)               | 2.1.1 Keyboard / 4.1.2 Name, Role, Value                    | A       | "Add deal" is a clickable `div`: not focusable, no role.              |
| [Pipeline.tsx](src/pages/pipeline/Pipeline.tsx)               | 1.3.1 Info and Relationships                                | A       | Stage columns are unlabelled `div`s with no heading structure.        |
| [Pipeline.tsx](src/pages/pipeline/Pipeline.tsx)               | 2.4.3 Focus Order                                           | A       | Positive `tabIndex` values scramble the focus order.                  |
| [Pipeline.tsx](src/pages/pipeline/Pipeline.tsx)               | 2.2.1 Timing Adjustable / 4.1.3 Status Messages             | A / AA  | Confirmation toast disappears after 1.5 seconds.                      |
| [Pipeline.module.css](src/pages/pipeline/Pipeline.module.css) | 1.4.1 Use of Color / 1.4.11 Non-text Contrast               | A / AA  | Drop target shown only by a faint colour change.                      |
| [Pipeline.module.css](src/pages/pipeline/Pipeline.module.css) | 2.2.2 Pause, Stop, Hide / 2.3.3 Animation from Interactions | A / AAA | Won column flashes indefinitely and ignores `prefers-reduced-motion`. |
| [Pipeline.module.css](src/pages/pipeline/Pipeline.module.css) | 1.4.12 Text Spacing / 1.4.4 Resize Text                     | AA      | Fixed-height cards clip enlarged or spaced text.                      |
| [Pipeline.module.css](src/pages/pipeline/Pipeline.module.css) | 1.4.3 Contrast (Minimum)                                    | AA      | "Add deal" is white on light green (about 2:1).                       |
| [AddDealDialog.tsx](src/pages/pipeline/AddDealDialog.tsx)     | 2.4.3 Focus Order                                           | A       | Dialog doesn't move focus into itself or keep it there.               |
| [AddDealDialog.tsx](src/pages/pipeline/AddDealDialog.tsx)     | 3.3.2 Labels or Instructions / 1.3.1 Info and Relationships | A       | Deal name has a placeholder instead of a label.                       |
| [AddDealDialog.tsx](src/pages/pipeline/AddDealDialog.tsx)     | 2.5.3 Label in Name / 3.3.2 Labels or Instructions          | A       | Date field labelled "When?" with no format hint.                      |
| [AddDealDialog.tsx](src/pages/pipeline/AddDealDialog.tsx)     | 3.3.3 Error Suggestion                                      | AA      | Every error message just says "Invalid".                              |

### Projects

| Location                                              | WCAG                                             | Level | Failure                                                               |
| ----------------------------------------------------- | ------------------------------------------------ | ----- | --------------------------------------------------------------------- |
| [Projects.tsx](src/pages/projects/Projects.tsx)       | 1.3.1 Info and Relationships                     | A     | List semantics removed with `role="presentation"`.                    |
| [Projects.tsx](src/pages/projects/Projects.tsx)       | 2.1.1 Keyboard                                   | A     | Project cards open on mouse click only; the name is no longer a link. |
| [Projects.tsx](src/pages/projects/Projects.tsx)       | 1.1.1 Non-text Content / 4.1.2 Name, Role, Value | A     | Progress bars have no label or description.                           |
| [ViewProject.tsx](src/pages/projects/ViewProject.tsx) | 1.3.1 Info and Relationships                     | A     | Task table has no caption.                                            |
| [ViewProject.tsx](src/pages/projects/ViewProject.tsx) | 4.1.2 Name, Role, Value                          | A     | Assignee and status dropdowns in the table have no accessible name.   |
| [ViewProject.tsx](src/pages/projects/ViewProject.tsx) | 3.2.2 On Input                                   | A     | Setting a task to "Done" navigates away from the page.                |
| [ViewProject.tsx](src/pages/projects/ViewProject.tsx) | 3.3.2 Labels or Instructions                     | A     | "Add task" assignee field has a placeholder instead of a label.       |

### Dashboard

| Location                                           | WCAG                                             | Level  | Failure                                                  |
| -------------------------------------------------- | ------------------------------------------------ | ------ | -------------------------------------------------------- |
| [Dashboard.tsx](src/pages/dashboard/Dashboard.tsx) | 3.1.2 Language of Parts                          | AA     | French welcome text without `lang="fr"`.                 |
| [Dashboard.tsx](src/pages/dashboard/Dashboard.tsx) | 1.3.1 Info and Relationships                     | A      | Heading jumps from h1 to h3.                             |
| [Dashboard.tsx](src/pages/dashboard/Dashboard.tsx) | 1.4.3 Contrast (Minimum)                         | AA     | Revenue figure labels are very light grey on white.      |
| [Dashboard.tsx](src/pages/dashboard/Dashboard.tsx) | 4.1.2 Name, Role, Value                          | A      | Workload progress bars have no accessible name.          |
| [Dashboard.tsx](src/pages/dashboard/Dashboard.tsx) | 2.4.4 Link Purpose / 2.5.8 Target Size (Minimum) | A / AA | Tiny 10px "here" links to projects.                      |
| [Dashboard.tsx](src/pages/dashboard/Dashboard.tsx) | 1.4.1 Use of Color                               | A      | Overdue / due today / upcoming shown only by dot colour. |

### Team settings

| Location                                        | WCAG                                                   | Level | Failure                                                                  |
| ----------------------------------------------- | ------------------------------------------------------ | ----- | ------------------------------------------------------------------------ |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 4.1.2 Name, Role, Value                                | A     | Member role dropdowns have no accessible name.                           |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 4.1.3 Status Messages                                  | AA    | Nothing is shown or announced after sending an invitation.               |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 1.3.5 Identify Input Purpose                           | AA    | Invite email field is `type="text"` with autocomplete off.               |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 2.5.3 Label in Name                                    | A     | "Resend" button is announced as "Send reminder email".                   |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 4.1.2 Name, Role, Value / 1.1.1 Non-text Content       | A     | Revoke is an icon-only bin button with no accessible name.               |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 3.3.4 Error Prevention                                 | AA    | Revoking an invitation is immediate, with no confirmation or undo.       |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 1.3.1 Info and Relationships / 4.1.2 Name, Role, Value | A     | Permission checkboxes have no label tying them to a role and permission. |
| [Settings.tsx](src/pages/settings/Settings.tsx) | 2.1.4 Character Key Shortcuts                          | A     | Pressing "d" anywhere — even while typing — jumps to the dashboard.      |
