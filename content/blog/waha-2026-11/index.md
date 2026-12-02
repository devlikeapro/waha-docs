---
title: "WAHA 2026.11 - Proxy Improvements, Group Status, and more!"
description: "WAHA 2026.11 - SOCKS5 proxy, proxy checks in API and Dashboard, Group Status, and more!"
excerpt: "WAHA 2026.11 - SOCKS5 proxy, proxy checks in API and Dashboard, Group Status, and more!"
date: 2026-12-02T00:00:00+00:00
draft: false
images: [ "waha-2026-11.png" ]
categories: [ "Releases" ]
tags: [ ]
contributors: [ "devlikeapro" ]
pinned: false
homepage: false
slug: waha-2026-11
---

[**WAHA 2026.11**]({{< relref "/docs/overview/changelog#202611" >}}) is out!

## Proxy Improvements

You can now use **SOCKS5** proxies - put the full URL in `server` - `scheme://username:password@host:port`
(credentials percent-encoded), or set `scheme` (`http` by default, `https` or `socks5`):

{{< tabs "proxy-socks5" >}}
{{< tab "URL" >}}
```http request
POST /api/sessions
```

```jsonc { title="Body" }
{
  "name": "default",
  "config": {
    "proxy": {
      "server": "socks5://user:p%40ss@localhost:1080"
    }
  }
}
```
{{< /tab >}}
{{< tab "Fields" >}}
```http request
POST /api/sessions
```

```jsonc { title="Body" }
{
  "name": "default",
  "config": {
    "proxy": {
      "server": "localhost:1080",
      "scheme": "socks5",
      "username": "username",
      "password": "P@ssw0rd"
    }
  }
}
```
{{< /tab >}}
{{< tab "Environment" >}}
```bash
WHATSAPP_PROXY_SERVER=socks5://user:p%40ss@localhost:1080
# or
WHATSAPP_PROXY_SERVER=localhost:1080
WHATSAPP_PROXY_SERVER_SCHEME=socks5
```
{{< /tab >}}
{{< /tabs >}}

Read more: [**🌐 Proxy · Configuration**]({{< relref "/docs/how-to/proxy#configuration" >}})

Also fixed: `%` in the proxy password. — [#2334](https://github.com/devlikeapro/waha/issues/2334)

## Proxy Checks

Now you can check if a proxy works with WhatsApp - in the **Dashboard** or via API.

{{< imgo src="waha-dashboard-proxy-checks.png" alt="Proxy Checks in Dashboard" full="false" >}}

In the **Dashboard**:
- **Session Config** → **Proxy On** → **Test Proxy** - the proxy from the form, before you save it
- **Sessions** → **More Actions** → **Run Proxy Checks** - the proxy the session has
- **Workers** → **More Actions** → **Run Proxy Checks** - any proxy, no session needed

It checks that the proxy connects, opens websites, keeps the same exit IP (rotating IPs can get the account flagged)
and keeps a WebSocket connection open.

Same checks via API:

```http request
POST /api/sessions/{session}/proxy/probe/exit-ip
```

```http request
POST /api/proxy/probe/websocket
```

Read more: [**🌐 Proxy · API**]({{< relref "/docs/how-to/proxy#api" >}}) and
[**📊 Dashboard · Proxy Checks**]({{< relref "/docs/how-to/dashboard#proxy-checks" >}})
— [#2335](https://github.com/devlikeapro/waha/issues/2335), [#751](https://github.com/devlikeapro/waha/issues/751)

## Group Status

<p align="center">
  <img src="whatsapp-group-status.png" alt="WhatsApp Group Status" width="300"/>
</p>

Statuses posted to a group now come as regular `message` events in the group, with `isGroupStatus: true`.
— [#2350](https://github.com/devlikeapro/waha/issues/2350)

## Changelog

A few more features and lots of fixes - sessions stuck in `STARTING` on **WEBJS** and **GOWS**, status sending on **WEBJS**,
group acks and `markOnline: false` on **NOWEB**, and more.

Full list in [**🆕 Changelog · 2026.11**]({{< relref "/docs/overview/changelog#202611" >}}).
