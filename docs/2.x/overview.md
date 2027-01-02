---
layout: default
title: Overview
parent: uSupport 2.x (Umbraco 13)
nav_order: 1
search_exclude: true
---

# Overview

{: .warning }
This page is for **uSupport 2.x** on Umbraco 13 and is no longer updated. On Umbraco 17? Read the [current Overview page](/uSupport-documentation/docs/overview/).

uSupport targets modern Umbraco installs and adds both an editor-facing ticket dashboard and a support-focused backoffice section.

## Requirements

The current package targets `net8.0` and references Umbraco `13.0.3`. In practice, this documentation should be treated as documentation for the Umbraco 13 version of uSupport.

## What gets installed

When the package starts, it registers:

* A `uSupport` section protected by section access
* Trees for **Tickets**, **Ticket types**, **Ticket statuses**, and **Settings**
* A dashboard in the Content section where editors can create and review tickets
* Database migrations for `uSupportTicket`, `uSupportTicketType`, `uSupportTicketStatus`, `uSupportTicketComment`, and `uSupportTicketHistory`

The initial migration also seeds default ticket types and statuses so the package is usable immediately after installation.

## Configuration

Settings are edited in the backoffice under **uSupport > Settings**. `appsettings.json` is only read once, the first time 2.4.0 or later starts: the values under `uSupport:Settings:Tickets` are copied to the database, and later changes to the file do nothing.

## Default data

Default ticket types:

* Page error
* System error
* General question

Default ticket statuses:

* New
* In progress
* Answered
* Resolved

## Versioning
uSupport follows semantic versioning ([semver.org](https://semver.org/)). Each release number indicates the expected scope of change so upgrades are easier to evaluate before you install them.

| Major        | Minor        | Patch |
|:-------------|:------------------|:------|
| A release that includes breaking or incompatible changes. | A release that adds new features in a backward-compatible way. | A release that contains backward-compatible fixes and small improvements. |

{% include no-such-file.html %}
