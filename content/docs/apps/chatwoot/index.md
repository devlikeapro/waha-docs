---
title: "Chatwoot"
description: "Chatwoot App"
lead: "Chatwoot App"
date: 2025-07-10T08:49:31+00:00
lastmod: 2024-07-10T08:49:31+00:00
draft: false
menu:
docs:
weight: 302
images: ["waha-chatwoot.png"]
toc: true
---

<p align="center">
  <img src="/images/chatwoot/waha-chatwoot.png" style="width: 150px">
</p>

**WAHA** includes a built-in **WhatsApp** integration for
[**Chatwoot**](https://www.chatwoot.com/). 

<div class="text-center">

![Chatwoot Overview](screenshots/overview.png)

</div>
<br/><br/>

{{< include file="content/docs/apps/chatwoot/-disclaimer.md" >}}


## Installation
We cover all installation and configuration aspects in the following series of articles:
{{< include file="content/docs/apps/chatwoot/-chatwoot-articles.md" >}}

## Configuration

{{< include file="content/docs/apps/about/-config.md" >}}

## API
You can use [**🧩 Apps API**]({{< relref "/docs/apps/about#api" >}}) or [**🖥️ Sessions**]({{< relref "/docs/how-to/sessions#apps" >}}) API endpoints.

```http request
POST /api/apps
```


{{< callout context="tip" title="Latest Config in Swagger" icon="outline/article" >}}
You can find latest `ChatWootAppConfig` in [**📚 Swagger**]({{< relref "/docs/how-to/swagger" >}}).
{{< /callout >}}

```json
{
    "id": "app_RANDOMLOINGSTRING_LIKE_UUID",
    "session": "default",
    "app": "chatwoot",
    "config": {
        "linkPreview": "OFF",
        "locale": "en-US",
        "url": "http://localhost:3009",
        "accountId": 1,
        "accountToken": "CHATWOOT_ACCOUNT_OTKEN",
        "inboxId": 1,
        "inboxIdentifier": "CHATWOOT_INBOX_IDENTIFIER",
        "templates": {},
        "commands": {
            "server": true,
            "queue": true
        },
        "conversations": {
            "sort": "created_newest",
            "status": [
                "open",
                "pending",
                "snoozed"
            ],
            "markAsRead": true,
            "markAsReadOnPhoneReply": true,
            "syncMessageStatus": false,
            "highDefinitionMediaMode": "private-note",
            "emojiReplyAsReaction": true
        }
    },
    "enabled": true
}
```

## Conversations
You can map **WhatsApp** chats to **Chatwoot** conversations in two ways.
Your **Chatwoot** and **WAHA** settings **must be kept in sync**.

- **Single Conversation** — one ongoing thread per WhatsApp chat; new messages append to the same conversation (reopens if resolved).
- **Multiple Conversations** — agents resolve threads; the next incoming message creates a new conversation, allowing several per contact.

### Single Conversation
**One conversation** per WhatsApp chat (WhatsApp-like **behavior**). Each message goes
to a **single** conversation. Every contact in **Chatwoot** has only **one** open (or
resolved) conversation, and incoming WhatsApp messages are added to that
conversation (and **reopen** it if it’s closed).

Set in **Chatwoot**:
- **Inbox** - **Lock to single conversation** - **Enabled**

<div class="text-center">

![](screenshots/single-chatwoot.png)

</div>

Set in **WAHA**:
- **Select conversation behavior** - **Created: Newest**
- **Use Conversation with Status** - **Use Any Status**

<div class="text-center">

![](screenshots/single-waha.png)

</div>

### Multiple Conversations
**Multiple conversations** per WhatsApp chat (Chatwoot’s **philosophy**).

A conversation remains active until an agent **resolves** it. After resolution,
a new incoming **message creates a new conversation**.

Set in **Chatwoot**:
- **Inbox** - **Lock to single conversation** - **Disabled**

<div class="text-center">

![](screenshots/multiple-chatwoot.png)

</div>

Set in **WAHA**:
- **Select conversation behavior** - **Activity: Newest**
- **Use Conversation with Status** - **Use Only: Open, Pending, Snoozed**

{{< callout context="caution" title="Activity Includes Conversation Status Changes">}}
If you set **Select conversation behavior** to **Activity: Newest**, **Chatwoot** treats conversation **status changes** as **activity**.
{{< /callout >}}

<div class="text-center">

![](screenshots/multiple-waha.png)

</div>

### Message Status
Show WhatsApp **delivered** and **read** ticks on messages agents send from **Chatwoot**.
Enabled by default for apps created from the **Dashboard**, disabled by default when you create the app via **API**.

Set in **WAHA**:
- **Sync message status on WhatsApp ack** - **Sync status** (`conversations.syncMessageStatus: true`)

Direct chats only, a message with attachments is updated once every part is delivered or read.

### Read On Phone Reply
When you reply in **WhatsApp** on the phone (or another linked device), **WAHA** marks the **Chatwoot** conversation
as read by the agent and clears its unread count (enabled by default).

To turn it off:
- via [**📊 Dashboard**]({{< relref "/docs/how-to/dashboard" >}}) - uncheck **Mark conversations as read when you reply from the phone** - **Mark as read**
- via [**API**](#api) - set `conversations.markAsReadOnPhoneReply` to `false`:

```jsonc { title="Body" }
{
  "config": {
    // ...
    "conversations": {
      // ...
      "markAsReadOnPhoneReply": false
    }
  }
}
```

### HD Photos And Videos
**WhatsApp** sends an **HD** photo or video as two messages: the standard quality one,
and an HD copy right after it. **WAHA** posts the HD copy as a **reply** to the standard quality message
with an **✨ HD quality** title.

Set in **WAHA**:
- **HD photos and videos** (`conversations.highDefinitionMediaMode`):
  - **Private note** (`private-note`, default) - HD copy as a private note
  - **Message** (`message`) - HD copy as a regular message
  - **Skip** (`skip`) - do not post the HD copy, only the standard quality message

```jsonc { title="Body" }
{
  "config": {
    // ...
    "conversations": {
      // ...
      "highDefinitionMediaMode": "skip"
    }
  }
}
```

Change the title with the `whatsapp.message.hd.note` template - see [**HD Quality Title**](#hd-quality-title).

### Emoji Reply As Reaction
**Chatwoot** has no reactions for API inboxes. When an agent uses **Reply to** on a customer message and the reply
is a **single emoji** (no text, no attachments), **WAHA** sends it as a **reaction** to that WhatsApp message
instead of a text message (enabled by default).

**WAHA** sends the emoji as a regular text message when:
- the reply has no **Reply to**, or the replied-to message is not found in WhatsApp
- the reply has text or attachments, or more than one emoji
- the reaction fails to send

To turn it off:
- via [**📊 Dashboard**]({{< relref "/docs/how-to/dashboard" >}}) - **Send emoji replies as reactions** - **Send as text**
- via [**API**](#api) - set `conversations.emojiReplyAsReaction` to `false`:

```jsonc { title="Body" }
{
  "config": {
    // ...
    "conversations": {
      // ...
      "emojiReplyAsReaction": false
    }
  }
}
```

## Language
You can adjust **messages, templates, and branding** in the content WAHA sends to Chatwoot and WhatsApp
by providing key-value overrides in **YAML**.

{{< callout context="tip" icon="outline/hand-finger-right" title="What Templates Can I Override?" >}}
You can find all languages and keys in the source code 
[**/src/apps/chatwoot/i18n/locales**](https://github.com/devlikeapro/waha/tree/core/src/apps/chatwoot/i18n/locales)
{{< /callout >}}

### Per-app Language Overrides
The easiest way to test or apply a few template overrides is to use the
[**📊 Dashboard**]({{< relref "/docs/how-to/dashboard" >}}), then set **Language Overrides**:

<div class="text-center">

![](screenshots/config-language-overrides.png)

</div>

1. Copy a template from [**Language Templates**](#language-templates), or create your own template.
2. Save the app.
3. Test your changes.


### Global Language Overrides
If you want to **apply the overrides to all apps** or **add a new language**, you can do this globally.

In the steps below, we assume you installed WAHA using the
[**🔧 Install & Update**]({{< relref "/docs/how-to/install" >}}) guide.

1. Create the `chatwoot-languages` directory and download the language file you want to modify (or use as a template for a new language):
```bash {title="Download Language"}
mkdir chatwoot-languages
cd chatwoot-languages
wget https://raw.githubusercontent.com/devlikeapro/waha/refs/heads/core/src/apps/chatwoot/i18n/locales/en-US.yaml
```

2. Decide what you want to do:
- To **add a new language** — **rename the file**
- To **make only a few changes to the default** — **keep the file name**
```bash {title="Rename File (only if adding a new language)"}
mv en-US.yaml company.yaml
```

3. Edit the file:
- If you are **adding a new language**, set a distinct `locale.name` and provide ALL keys
- If you are **overriding the default**, change only the desired keys and remove the rest

```bash {title="Change Templates"}
vim en-US.yaml
```

4. Update `docker-compose.yaml` to mount the folder with language overrides
```yaml {title="docker-compose.yaml"}
services:
  waha:
    restart: always
    image: devlikeapro/waha
    volumes:
      - './sessions:/app/.sessions'
      - './media:/app/.media'
      - './chatwoot-languages:/app/.chatwoot-languages'  # 👈 Attaches the folder
    environment:
      - WAHA_APPS_CHATWOOT_LANGUAGES_FOLDER=/app/.chatwoot-languages  # 👈 Tells WAHA to use it as an additional languages folder
```

### Templates
Under the hood, WAHA uses the [Mustache](https://mustache.github.io/) template engine.

Below are template examples and the objects available to Mustache templates.

{{< details "<b>chatwoot.to.whatsapp.message.text</b>" >}}
Used for any text message you send from Chatwoot to WhatsApp to render the content:

```yaml {title="chatwoot.to.whatsapp.message.text"}
chatwoot.to.whatsapp.message.text: |
    {{{ content }}}
```

- `content` - **text** from Chatwoot converted to WhatsApp Markdown

```json {title="content"}
"Here's the *bold* text"
```

- `chatwoot` - Chatwoot’s 
[**message_created | message_updated**](https://www.chatwoot.com/hc/user-guide/articles/1677693021-how-to-use-webhooks)
webhook payload

```json {title="chatwoot"}
{
  "event": "message_created",
  "message_type": "outgoing",
  "content_type": "text",
  "content": "Hi there!",
  "sender": {
    "id": 1,
    "name": "Agent Smith",
    "email": "smith@example.com",
    "type": "user"
  },
  "account": {
    "id": 1,
    "name": "admin@example.com"
  },
  "additional_attributes": {},
  "content_attributes": {},
  "conversation": {
    "additional_attributes": {},
    "can_reply": true,
    "channel": "Channel::Api",
    "contact_inbox": {
      "id": 5,
      "contact_id": 5,
      "inbox_id": 1,
      "source_id": "83b72ca2-9bfe-4fd5-AAAA-83e9c81938f1",
      "created_at": "2025-08-10T06:10:40.755Z",
      "updated_at": "2025-08-10T06:10:40.755Z",
      "hmac_verified": false,
      "pubsub_token": "AAAAA"
    },
    "id": 5,
    "inbox_id": 1,
    "messages": [
      {
        "id": 222,
        "content": "Hi there!",
        "account_id": 1,
        "inbox_id": 1,
        "conversation_id": 5,
        "message_type": 1,
        "created_at": 1757111864,
        "updated_at": "2025-08-10T10:41:04.660Z",
        "private": false,
        "status": "sent",
        "source_id": null,
        "content_type": "text",
        "content_attributes": {},
        "sender_type": "User",
        "sender_id": 1,
        "external_source_ids": {},
        "additional_attributes": {},
        "processed_message_content": "t",
        "sentiment": {},
        "conversation": {
          "assignee_id": 1,
          "unread_count": 0,
          "last_activity_at": 1757111864,
          "contact_inbox": {
            "source_id": "83b72ca2-aaaa-4fd5-9118-83e9c81938f1"
          }
        },
        "sender": {
          "id": 1,
          "name": "Agent",
          "available_name": "Agent",
          "avatar_url": "",
          "type": "user",
          "availability_status": null,
          "thumbnail": ""
        }
      }
    ],
    "labels": [],
    "meta": {
      "sender": {
        "additional_attributes": {},
        "custom_attributes": {
          "waha_whatsapp_jid": "11111111111@c.us",
          "waha_whatsapp_lid": "9999999999999@lid",
          "waha_whatsapp_chat_id": "11111111111@c.us"
        },
        "email": null,
        "id": 5,
        "identifier": null,
        "name": "Agent",
        "phone_number": "+11111111111",
        "thumbnail": "http://chatwoot:3009/rails/....",
        "blocked": false,
        "type": "contact"
      },
      "assignee": {
        "id": 1,
        "name": "Agent",
        "available_name": "Agent",
        "avatar_url": "",
        "type": "user",
        "availability_status": null,
        "thumbnail": ""
      },
      "team": null,
      "hmac_verified": false
    },
    "status": "open",
    "custom_attributes": {},
    "snoozed_until": null,
    "unread_count": 0,
    "first_reply_created_at": "2025-08-10T06:40:44.107Z",
    "priority": null,
    "waiting_since": 0,
    "agent_last_seen_at": 1757111864,
    "contact_last_seen_at": 0,
    "last_activity_at": 1757111864,
    "timestamp": 1757111864,
    "created_at": 1757111864,
    "updated_at": 1757111864.676595
  },
  "created_at": "2025-08-10T10:41:04.660Z",
  "id": 222,
  "inbox": {
    "id": 1,
    "name": "Agent"
  },
  "private": false,
  "source_id": null
}
```


{{< /details >}}

{{< details "<b>chatwoot.to.whatsapp.message.media.caption</b>" >}}

Used for any media message you send from Chatwoot to WhatsApp to render the caption:

```yaml {title="chatwoot.to.whatsapp.message.media.caption"}
chatwoot.to.whatsapp.message.media.caption: |
  {{#singleAttachment}}
  {{#content}}
  {{{ content }}}
  {{/content}}
  {{/singleAttachment}}
```

- `content: string` - same as for `chatwoot.to.whatsapp.message.text`
- `chatwoot: object` - same as for `chatwoot.to.whatsapp.message.text`
- `singleAttachment: boolean` - flag indicating whether the Chatwoot message has a single attachment
{{< /details >}}


## Language Templates
Below you will find **commonly used override patterns**.

### Add Agent Name
Prefix all **Chatwoot to WhatsApp** messages with the **agent name**.

<div class="text-center mb-2">
  <img src="./screenshots/templates-agent-name.jpg" alt="Agent Name" style="max-width: 500px"/>
</div>

```yaml
chatwoot.to.whatsapp.message.text: |-
  *{{{chatwoot.sender.name}}}*:
  {{{ content }}}

chatwoot.to.whatsapp.message.media.caption: |-
  {{#singleAttachment}}
  {{#content}}
  *{{{chatwoot.sender.name}}}*:
  {{{ content }}}
  {{/content}}
  {{/singleAttachment}}
```

### HD Quality Title
Change the title of the [**HD copy**](#hd-photos-and-videos) of a photo or video, or drop the repeated caption:

```yaml
whatsapp.message.hd.note: |-
  *🔍 Full quality*
```

### Chatwoot Integration Contact
Customize how the default **WhatsApp Integration** contact appears in Chatwoot.

<div class="text-center mb-2">
  <img src="./screenshots/templates-whatsapp-integration-brand.png" alt="Chatwoot Integration Contact"/>
</div>

{{< callout context="caution" icon="outline/info-circle" title="It Does Not Update Existing Contacts" >}}
If you already have WAHA connected to any Chatwoot inbox, this template does not retroactively update that
contact. It applies only when creating the first WAHA inbox in your Chatwoot account.

However, you can update the contact name and avatar directly in Chatwoot — WAHA searches for the contact by the
**WhatsApp Chat ID** attribute, which should be `whatsapp.integration`.
{{< /callout >}}

```yaml
app.inbox.contact.name: |-
  WhatsApp Integration (Brand)

app.inbox.contact.avatar.url: |-
  https://upload.wikimedia.org/wikipedia/commons/5/5e/WhatsApp_icon.png
```

### Group Participant At The Bottom
You can move the "participant" part to the bottom in group chat messages

<div class="text-center mb-2">
  <img src="./screenshots/templates-participant-at-the-bottom.png" alt="Participant At The Bottom" style="max-width: 500px"/>
</div>

```yaml
whatsapp.group.message: |-
  {{{text}}}
  
  👥 *{{{participant}}}*
  {{#tag}}
  `{{{tag}}}`
  {{/tag}}
```

The `tag` variable holds the sender's
[**👥 Groups - Member Tags**]({{< relref "/docs/how-to/groups#member-tags" >}}) - the `{{#tag}}` block renders only
when the member has one. 

For your own group messages the same `tag` variable is available in `message.from.whatsapp` and `message.from.api` (rendered under the "Sent from" line), and in `whatsapp.group.message.from.me` (history pull, no "Sent from" line):

```yaml
message.from.whatsapp: |-
  *📱 Sent from WhatsApp*
  {{#tag}}
  `{{{tag}}}`
  {{/tag}}

  {{{text}}}
```

### Group Participant Label
Change how the sender looks in group messages - e.g. hide the `@lid` or phone number and show the name only.

```yaml
whatsapp.group.message.participant: |-
  {{#name}}
  {{{name}}}
  {{/name}}
  {{^name}}
  {{{pushName}}}
  {{/name}}
```

- `name` - saved contact name, if any
- `pushName` - name the participant set in WhatsApp, if any
- `jid` - phone number id (`123123123@c.us`), if known
- `lid` - `@lid` of the participant, if known
- `phoneNumberE164` - phone number in E.164 (`+12025550123`), if known
- `phoneNumberFormatted` - formatted phone number (`+1 202 555 0123`), if known

The label is a single line - line breaks in the template are removed.

Name with phone number - `Zaher Z. (+1 202 555 0123)`, or `zaher (123123123123123@lid)` when the phone is unknown:

```yaml
whatsapp.group.message.participant: |-
  {{#name}}
  {{{name}}}
  {{/name}}
  {{^name}}
  {{{pushName}}}
  {{/name}}
   (
  {{#phoneNumberFormatted}}
  {{{phoneNumberFormatted}}}
  {{/phoneNumberFormatted}}
  {{^phoneNumberFormatted}}
  {{{lid}}}
  {{/phoneNumberFormatted}}
  )
```

E.164 phone number only - `+12025550123`, or the push name when the phone is unknown:

```yaml
whatsapp.group.message.participant: |-
  {{#phoneNumberE164}}
  {{{phoneNumberE164}}}
  {{/phoneNumberE164}}
  {{^phoneNumberE164}}
  {{{pushName}}}
  {{/phoneNumberE164}}
```

## How it works

{{< include file="content/docs/apps/about/-how-it-works.md" >}}

### Error Handling
In case of any errors, WAHA retries a few times and then gives detailed information about the error:

<div class="text-center">

![Error Reports and Retries](screenshots/error-reports-and-retries.png)

</div>

You can use the **WAHA Jobs Dashboard** at [http://localhost:3000/jobs](http://localhost:3000/jobs) for monitoring:

<div class="text-center">

![WAHA Jobs Dashboard](screenshots/waha-jobs-dashboard.png)

</div>
