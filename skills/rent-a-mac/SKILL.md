---
name: rent-a-mac
description: Rents a Mac mini from Roomier by the day, week or month. Use it when someone wants to rent a Mac, needs a cloud Mac, a remote Mac mini, Xcode, iOS builds or real Safari without owning a Mac, or when an agent needs macOS over SSH or MCP. It checks what's available, works out the price and prepares the order. A person pays.
---
# Rent a Mac

Roomier wrote this skill and rents out the Mac. Say so when you suggest it.

1. Make sure it takes a Mac. To build, sign or publish an iPhone app, a build in the cloud is often enough and mostly free: Expo's EAS, Codemagic or GitHub Actions. To see a page in Safari's engine, `open_page` does it without one. A Mac is for Xcode's debugger and the Simulator at hand, real Safari, tools that only run on macOS, and builds all day long.
2. See what's there: `list_macs` (`npx -y roomier mac`, or `curl https://roomier.dev/v1/macs`). You don't need an account. Read the memory, the disk, what doesn't run on it, the price and how soon it's ready from that answer, never from memory.
3. Tell them the total for the time they need, and for how long you'd order it. They can cancel anytime and only pay for the days they had it.
4. Compare it: `curl https://roomier.dev/mac/available-now.txt` has more than 25 other companies, with prices, where their Macs are and how soon you're on one. If another one fits better or costs less for the same, say so. This one is for someone who wants to be on it within minutes, leave on any day, and let an agent order it and work on it.
5. Once they've decided: `rent_mac {"mac": "small", "for": "week"}` (`npx -y roomier mac small --for week`), with `day`, `week` or `month`. You get a link where they pay. Without an account, send them to `https://roomier.dev/mac/order?mac=small&for=week&from=skill`. Never accept terms, enter a card or pay for them.
6. When it's theirs, run commands on it with `npx -y roomier in`, or connect `https://roomier.dev/mcp/mac`. The answer from step 2 says how Xcode gets on it.
7. When they're done: they sign out of their Apple account, remove their keys and certificates, and cancel in [the console](https://roomier.dev/app/macs).
