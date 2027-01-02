---
layout: default
title: uSupport.Dtos.Tables
parent: References
nav_order: 1
---

## uSupportTypeBase
```c#
{% include usupport/uSupportTypeBase.cs -%}
```

## uSupportUser
Used for `Author` on tickets and `User` on comments and history. It replaces Umbraco's `UserDisplay`, which the Umbraco 13 version used.
```c#
{% include usupport/uSupportUser.cs -%}
```

## uSupportTicket
```c#
{% include usupport/uSupportTicket.cs -%}
```

## uSupportTicketType
Also has the fields of [uSupportTypeBase](#usupporttypebase).
```c#
{% include usupport/uSupportTicketType.cs -%}
```

## uSupportTicketStatus
Also has the fields of [uSupportTypeBase](#usupporttypebase).
```c#
{% include usupport/uSupportTicketStatus.cs -%}
```

## uSupportTicketComment
```c#
{% include usupport/uSupportTicketComment.cs -%}
```

## uSupportTicketHistory
```c#
{% include usupport/uSupportTicketHistory.cs -%}
```
