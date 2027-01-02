---
layout: default
title: Comment
parent: uSupport 2.x (Umbraco 13)
nav_order: 5
search_exclude: true
---

# Comment

{: .warning }
This page is for **uSupport 2.x** on Umbraco 13 and is no longer updated. On Umbraco 17? Read the [current Comment page](/uSupport-documentation/docs/features/comment/).

Comments make it possible to continue the conversation after a ticket has been created. They are useful for follow-up questions, clarifications, and adding new information without creating a separate ticket.

## Overview

Comments are stored against a specific ticket and returned in reverse chronological order, with the newest comment first.

When a comment is added:

* The ticket's `LastUpdatedBy` value is updated
* The ticket's `LastUpdated` timestamp is refreshed
* uSupport can send an update email to the address configured in [TicketUpdateEmail](/uSupport-documentation/docs/2.x/settings/#ticketupdateemail)

Comments are the public conversation attached to a ticket. Staff-only notes belong in the ticket's `InternalComment` field instead.

## Notifications
[Read more about notifications](/uSupport-documentation/docs/2.x/extending)

## References
- [Properties](/uSupport-documentation/docs/2.x/tables#usupportticketcomment)
- [IuSupportTicketCommentService](/uSupport-documentation/docs/2.x/services#iusupportticketcommentservice)
