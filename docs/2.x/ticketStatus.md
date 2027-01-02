---
layout: default
title: Ticket status
parent: uSupport 2.x (Umbraco 13)
nav_order: 4
search_exclude: true
---

# Ticket statuses

{: .warning }
This page is for **uSupport 2.x** on Umbraco 13 and is no longer updated. On Umbraco 17? Read the [current Ticket status page](/uSupport-documentation/docs/features/ticketStatus/).

Ticket statuses show where a ticket is in its lifecycle and make it easier for users and support staff to understand whether work is still active.

## Overview

Each status includes the shared `uSupportTypeBase` fields:

* `Alias`
* `Name`
* `Order`
* `Color`
* `Icon`

Status-specific fields are:

* `Default`
* `Active`

Status behavior:

* `Default`: newly created tickets receive this status
* `Active`: if `false`, tickets with that status are treated as resolved

### Default statuses
* New
* In progress
* Answered
* Resolved

`Resolved` is the only built-in status where `Active` is `false`.

## Resolution behavior

When a support user changes a ticket from one status to another:

* Moving to an active status clears the resolved date
* Moving to an inactive status sets the resolved date
* The status change is added to ticket history

## Ordering and deletion

Statuses can be sorted in the tree. If a status is already used by tickets, the delete flow previews those dependencies before deletion.

## Notifications
[Read more about notifications](/uSupport-documentation/docs/2.x/extending)

## References
- [Properties](/uSupport-documentation/docs/2.x/tables#usupportticketstatus)
- [IuSupportTicketStatusService](/uSupport-documentation/docs/2.x/services#iusupportticketstatusservice)

## Screenshots

<img src="/uSupport-documentation/assets/2.x/ticketStatus.PNG">
