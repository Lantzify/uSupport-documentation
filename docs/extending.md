---
layout: default
title: Extending
nav_order: 7
---

# Extending

uSupport publishes Umbraco notifications when tickets, types, statuses, and comments change. This is the main extension point for adding custom behavior such as extra emails, external integrations, or audit hooks.

## Tickets

* **CreateTicketNotification**: published when a ticket is created
* **DeleteTicketNotification**: published when a ticket is deleted
* **UpdateTicketNotification**: published when a ticket is updated
* **UpdateTicketSendEmailNotification**: published when a ticket update tries to email the author, even if sending fails
* **UpdateTicketResolvedNotification**: published when a ticket is moved to a non-active status
* **TicketHistoryNotification**: published when a ticket is updated, but not when a comment is added. Used by the built-in history handler

## Ticket types

* **CreateTicketTypeNotification**: published when a type is created
* **DeleteTicketTypeNotification**: published when a type is deleted
* **UpdateTicketTypeNotification**: published when a type is updated

## Ticket statuses

* **CreateTicketStatusNotification**: published when a status is created
* **DeleteTicketStatusNotification**: published when a status is deleted
* **UpdateTicketStatusNotification**: published when a status is updated

## Comments

* **AddTicketCommentNotification**: published when a comment is added to a ticket

## Emails

* **EmailSendingNotification** (`uSupport.Notifications.Tickets`): published before uSupport sends an email. It exposes `TicketId`, `ToAddress`, `Subject`, and `TemplatePath`
* **EmailSentNotification** (`uSupport.Notifications.Tickets`): published after uSupport sends a ticket email, but not if sending fails. It exposes the same properties as `EmailSendingNotification`

## Built-in history handling

uSupport registers a handler that creates history entries from these notifications:

* `CreateTicketNotification`: a `Created` entry
* `AddTicketCommentNotification`: a `Comment` entry
* `EmailSentNotification`: a `SentEmail` entry
* `TicketHistoryNotification`: an `Updated` entry when the ticket type, ticket status, or internal comment changes, or `Resolved` if the ticket's status isn't active

## Usage

`DoStuff.cs`

```c#
using uSupport.Notifications;
using uSupport.Services.Interfaces;
using Umbraco.Cms.Core.Events;

public class DoStuff : INotificationAsyncHandler<CreateTicketNotification>
{
    private readonly IuSupportSettingsService _uSupportSettingsService;

    public DoStuff(IuSupportSettingsService uSupportSettingsService)
    {
        _uSupportSettingsService = uSupportSettingsService;
    }

    public async Task HandleAsync(CreateTicketNotification notification, CancellationToken cancellationToken)
    {
        await _uSupportSettingsService.SendEmail(
            "support@example.com",
            "Ticket received",
            "/Views/Partials/uSupport/Emails/NewTicketEmail.cshtml",
            notification.Ticket);
    }
}
```

`MyComposer.cs`

```c#
using uSupport.Notifications;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Events;

public class MyComposer : IComposer
{
    public void Compose(IUmbracoBuilder builder)
    {
        builder.AddNotificationAsyncHandler<CreateTicketNotification, DoStuff>();
    }
}
```

My own edit, to see that a new run leaves it alone.
