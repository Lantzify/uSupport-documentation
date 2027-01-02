---
layout: default
title: Settings
parent: Features
nav_order: 5
---

# Settings

Settings are stored in the database and edited under **uSupport > Settings** in the backoffice.

<img src="/uSupport-documentation/assets/settings.png" alt="The Settings page with the email settings">

For email delivery to work, Umbraco also needs working global SMTP configuration. Before sending, the service specifically checks that the SMTP `From` address is configured, along with an SMTP host or a pickup directory. If an email fails, the log has the reason.

## SendEmailOnTicketCreated
Controls whether an email should be sent when a new ticket is created.
<br />
Default value: **true**

```
"SendEmailOnTicketCreated": bool
```

## SendEmailOnTicketComment
Controls whether an email should be sent when a comment is added in the backoffice.
<br />
Default value: **true**

```
"SendEmailOnTicketComment": bool
```

## TicketUpdateEmail
It's called **Support email** in the backoffice. New tickets are sent to this address, and so are comments the ticket's author adds in the backoffice. You can provide a comma-separated list.
<br />
Default value: **None**
```
"TicketUpdateEmail": string
```

## EmailSubjectNewTicket
Subject line used for new ticket emails. You can add ticket properties by adding {} around the property name (e.g., `{ExternalTicketId}`, `{Title}`, `{Status.Name}`, `{Type.Name}`)
<br />
Default value: **A new ticket '{ExternalTicketId}' has been created**
```
"EmailSubjectNewTicket": string
```

## EmailSubjectUpdateTicket
Subject line used for ticket update emails. You can add ticket properties by adding {} around the property name (e.g., `{ExternalTicketId}`, `{Title}`, `{Status.Name}`, `{Type.Name}`)
<br />
Default value: **Ticket '{ExternalTicketId}' has been updated**
```
"EmailSubjectUpdateTicket": string
```

## EmailTemplateNewTicketPath
Path to the template used for new ticket emails.
<br />
Default value: **/Views/Partials/uSupport/Emails/NewTicketEmail.cshtml**
```
"EmailTemplateNewTicketPath": string
```

## EmailTemplateUpdateTicketPath
Path to the template used for ticket update emails.
<br />
Default value: **/Views/Partials/uSupport/Emails/UpdateTicketEmail.cshtml**
```
"EmailTemplateUpdateTicketPath": string
```

If you use your own templates, write the ticket type as `@Model.Type?.Name` in both. With `@Model.Type.Name`, the email isn't sent for a ticket whose type is missing.

## Email behavior summary

The package uses these settings in three different flows:

* **Create ticket**: if `SendEmailOnTicketCreated` is `true`, an email is sent to `TicketUpdateEmail`
* **Add comment** in the backoffice: if `SendEmailOnTicketComment` is `true`, an update email is sent to the ticket author, or to `TicketUpdateEmail` when the author wrote the comment
* **Save and send email** in the admin ticket editor: an update email is sent directly to the ticket author

If the email from **Save and send email** can't be sent, the ticket is still saved and the backoffice shows a warning.

## References
- [IuSupportSettingsService](/uSupport-documentation/docs/references/services#iusupportsettingsservice)
