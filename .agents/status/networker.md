# Networker
Status: working
Now: Installing QR library and building the join page

## Progress
- [x] Transport interface, in-memory transport, Supabase Realtime transport
- [x] Room codes, tokens, join links, protocol
- [x] HostRoom (host-authoritative sync, approvals, rejoin, snapshot) and PlayerSession/TvSession
- [x] Tests: view isolation, rejoin, host approval, dropped connections, host restart
- [ ] docs/supabase-setup.md
- [ ] Join page, QR component, app config with in-memory fallback

## Questions for the product manager
- Q: How does a typed-code join stay safe, since the code is short? | Options: approve every typed-code join / trust the code / always require the QR | Chose: typed-code joins and all rejoins by name wait for host approval; only QR joins (which carry a 128-bit room key) are auto-admitted
