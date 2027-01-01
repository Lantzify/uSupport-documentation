---
layout: default
title: Ticket type
parent: Features
nav_order: 2
---

# Ticket types
Ticket types define how users categorize tickets and what extra information they need to provide during ticket creation.

## Overview

Each ticket type includes the standard shared fields from `uSupportTypeBase`:

* `Alias`
* `Name`
* `Order`
* `Color`
* `Icon`

In addition, ticket types can store:

* `Description`
* `PropertyId`
* `PropertyName`
* `PropertyDescription`
* `PropertyView`
* `DataTypeKey`

`DataTypeKey` is the key of the attached Umbraco data type. `PropertyId` and `PropertyView` remain from the Umbraco 13 version and are only used when upgrading.

This allows a type to be either a simple category or a category with an attached Umbraco property editor.

### Default types
* Page error
* System error
* General question

### Umbraco property
You can attach an Umbraco data type to a ticket type when users need to provide structured input. The built-in `Page error` type does this by adding a page picker so the affected page can be selected directly.

When a ticket type contains a property editor, the create-ticket dialog shows it under the title and summary fields.

<img src="/uSupport-documentation/assets/create-ticket-field.png" alt="The Page field under the title and summary">

### Built-in example

The default `Page error` ticket type is seeded with:

* Name: `Page error`
* Alias: `pageError`
* Icon: `icon-layout`
* Color: `color-indigo`
* Description: `A page isn't working`
* Property name: `Page`
* Data type: `Content Picker`

{: .warning }
>  Unsupported data types:
> - Umbraco.MultiNodeTreePicker
> - Umbraco.MemberGroupPicker
> - Umbraco.MemberPicker
> - Umbraco.UserPicker
> - Umbraco.BlockList
> - Umbraco.ListView
> - Umbraco.Label

## Ordering and deletion

Ticket types are ordered manually in the tree. If tickets already depend on a type, the delete workflow shows those tickets before deletion so you can review the impact.

## Notifications
[Read more about notifications](/uSupport-documentation/docs/extending)

## References
- [Properties](/uSupport-documentation/docs/references/tables#usupporttickettype)
- [IuSupportTicketTypeService](/uSupport-documentation/docs/references/services#iusupporttickettypeservice)

## Screenshots

<img src="/uSupport-documentation/assets/ticket-types.png" alt="The list of ticket types">
