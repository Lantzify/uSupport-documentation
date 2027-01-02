---
title: Home
layout: home
nav_order: 1
---

<img src="/uSupport-documentation/assets/usupport.svg" alt="logotype" style="height: 110px; margin: 0 auto; display: block;">

---

## What is uSupport
uSupport is a ticketing package for Umbraco that keeps support work inside the backoffice. Editors can create and follow tickets from the Content section, while support staff manage the full workflow from the dedicated `uSupport` section.

## Why uSupport
The package is built around a simple idea: keep the issue, its status, its comments, and its history in one place. Instead of chasing old emails, support teams can work from searchable ticket lists, and editors can track progress without leaving Umbraco.

## Key features

* Content dashboard for creating and following tickets
* Dedicated `uSupport` section for support staff
* Customizable ticket [types](/uSupport-documentation/docs/features/ticketType) and [statuses](/uSupport-documentation/docs/features/ticketStatus)
* Ticket [comments](/uSupport-documentation/docs/features/comment), internal notes, and history tracking
* Email notifications
* Searchable active and resolved ticket lists

## How to create a ticket

**Step 1**. Open the dashboard in the Content section and click **Create ticket**.
<img src="/uSupport-documentation/assets/create-ticket-button.png" alt="The Create ticket button on the Support dashboard">

---

**Step 2**. Choose a [ticket type](/uSupport-documentation/docs/features/ticketType).
<img src="/uSupport-documentation/assets/create-ticket-type.png" alt="Choosing a ticket type">

---

**Step 3**. Enter a title and summary.

If the selected ticket type includes an Umbraco property, such as the default `Page error` type, fill in its extra field too. It's in the same dialog, under the title and summary.
<img src="/uSupport-documentation/assets/create-ticket-field.png" alt="The Page field under the title and summary">

Click **Create ticket**. uSupport generates an external ticket ID automatically.
<img src="/uSupport-documentation/assets/create-ticket-details.png" alt="The Create ticket button under a filled in title and summary">

---

**Step 4**. The ticket is created with the default [ticket status](/uSupport-documentation/docs/features/ticketStatus).

---

**Step 5**. If `TicketUpdateEmail` and your SMTP settings are configured, a notification email is sent to the address defined in that setting.
 <img src="/uSupport-documentation/assets/new-ticket-email.png" alt="The email about a new ticket">

---

**Step 6**. Support staff can now manage the ticket in the `uSupport` section, add comments, update the status, and optionally send update emails to the ticket author.
 <img src="/uSupport-documentation/assets/ticket-editor.png" alt="A ticket open in the uSupport section">
